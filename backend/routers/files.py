from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Optional
import uuid
import os

from database import get_db, SessionLocal
from models import UploadedFile, Analysis
from schemas import FileUploadResponse, FileListItem
from services.extractor import extract_text
from services.claude_service import analyze_document

router = APIRouter()

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")
MAX_BYTES = int(os.getenv("MAX_FILE_SIZE_MB", "50")) * 1024 * 1024

_EXT_MAP = {"pdf": "pdf", "csv": "csv", "txt": "txt", "xlsx": "xlsx", "xls": "xls"}


def _resolve_type(filename: str, content_type: str) -> str:
    if "." in filename:
        ext = filename.rsplit(".", 1)[-1].lower()
        if ext in _EXT_MAP:
            return _EXT_MAP[ext]
    raise HTTPException(
        status_code=400,
        detail=f"Unsupported file type. Allowed: PDF, CSV, Excel (.xlsx/.xls), TXT",
    )


@router.post("/upload", response_model=FileUploadResponse)
async def upload_file(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    project_id: Optional[str] = Form(None),
    db: Session = Depends(get_db),
):
    file_type = _resolve_type(file.filename or "", file.content_type or "")
    content = await file.read()

    if len(content) > MAX_BYTES:
        raise HTTPException(
            status_code=400,
            detail=f"File too large. Maximum size is {MAX_BYTES // 1024 // 1024} MB.",
        )

    file_id = uuid.uuid4()
    stored_name = f"{file_id}.{file_type}"
    file_path = os.path.join(UPLOAD_DIR, stored_name)

    os.makedirs(UPLOAD_DIR, exist_ok=True)
    with open(file_path, "wb") as f:
        f.write(content)

    db_file = UploadedFile(
        id=file_id,
        filename=stored_name,
        original_filename=file.filename or stored_name,
        file_type=file_type,
        file_size=len(content),
        status="uploaded",
        project_id=project_id if project_id else None,
    )
    db.add(db_file)
    db.commit()
    db.refresh(db_file)

    background_tasks.add_task(_process_file, str(file_id), file_path, file_type)

    return db_file


def _process_file(file_id: str, file_path: str, file_type: str) -> None:
    db = SessionLocal()
    try:
        db_file = db.query(UploadedFile).filter(UploadedFile.id == file_id).first()
        if not db_file:
            return

        db_file.status = "processing"
        db.commit()

        extracted = extract_text(file_path, file_type)
        db_file.extracted_text = extracted
        db.commit()

        result, raw = analyze_document(extracted)

        db.add(
            Analysis(
                file_id=file_id,
                document_type=result.get("document_type"),
                project_name=result.get("project_name"),
                urgent_items=result.get("urgent_items", []),
                overdue_items=result.get("overdue_items", []),
                waiting_on_someone=result.get("waiting_on_someone", []),
                project_risks=result.get("project_risks", []),
                weekly_summary=result.get("weekly_summary"),
                suggested_followups=result.get("suggested_followups", []),
                key_dates=result.get("key_dates", []),
                raw_response=raw,
            )
        )
        db_file.status = "analyzed"
        db.commit()

    except Exception as exc:
        db.rollback()
        row = db.query(UploadedFile).filter(UploadedFile.id == file_id).first()
        if row:
            row.status = "error"
            row.error_message = str(exc)
            db.commit()
    finally:
        db.close()


@router.get("/", response_model=List[FileListItem])
def list_files(project_id: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(UploadedFile).order_by(UploadedFile.upload_date.desc())
    if project_id:
        query = query.filter(UploadedFile.project_id == project_id)
    rows = query.all()
    return [
        FileListItem(
            id=r.id,
            original_filename=r.original_filename,
            file_type=r.file_type,
            file_size=r.file_size,
            upload_date=r.upload_date,
            status=r.status,
            has_analysis=len(r.analyses) > 0,
            error_message=r.error_message,
            project_id=r.project_id,
        )
        for r in rows
    ]


@router.get("/{file_id}")
def get_file(file_id: str, db: Session = Depends(get_db)):
    row = db.query(UploadedFile).filter(UploadedFile.id == file_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="File not found")
    return FileListItem(
        id=row.id,
        original_filename=row.original_filename,
        file_type=row.file_type,
        file_size=row.file_size,
        upload_date=row.upload_date,
        status=row.status,
        has_analysis=len(row.analyses) > 0,
        error_message=row.error_message,
        project_id=row.project_id,
    )


@router.delete("/{file_id}")
def delete_file(file_id: str, db: Session = Depends(get_db)):
    row = db.query(UploadedFile).filter(UploadedFile.id == file_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="File not found")

    path = os.path.join(UPLOAD_DIR, row.filename)
    if os.path.exists(path):
        os.remove(path)

    db.delete(row)
    db.commit()
    return {"message": "Deleted"}
