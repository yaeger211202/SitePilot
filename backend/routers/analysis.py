from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional

from database import get_db
from models import Analysis, UploadedFile
from schemas import AnalysisResponse, DashboardResponse

router = APIRouter()


@router.get("/dashboard", response_model=DashboardResponse)
def get_dashboard(project_id: Optional[str] = None, db: Session = Depends(get_db)):
    file_query = db.query(UploadedFile)
    if project_id:
        file_query = file_query.filter(UploadedFile.project_id == project_id)
    files = file_query.all()

    file_ids = [f.id for f in files]
    analysis_query = db.query(Analysis).order_by(Analysis.created_at.desc())
    if project_id:
        analysis_query = analysis_query.filter(Analysis.file_id.in_(file_ids))
    analyses = analysis_query.all()

    return DashboardResponse(
        total_files=len(files),
        analyzed_files=sum(1 for f in files if f.status == "analyzed"),
        urgent_count=sum(len(a.urgent_items or []) for a in analyses),
        overdue_count=sum(len(a.overdue_items or []) for a in analyses),
        waiting_count=sum(len(a.waiting_on_someone or []) for a in analyses),
        risk_count=sum(len(a.project_risks or []) for a in analyses),
        analyses=[AnalysisResponse.model_validate(a) for a in analyses],
    )


@router.get("/file/{file_id}", response_model=AnalysisResponse)
def get_file_analysis(file_id: str, db: Session = Depends(get_db)):
    row = (
        db.query(Analysis)
        .filter(Analysis.file_id == file_id)
        .order_by(Analysis.created_at.desc())
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="No analysis found for this file")
    return row


@router.get("/{analysis_id}", response_model=AnalysisResponse)
def get_analysis(analysis_id: str, db: Session = Depends(get_db)):
    row = db.query(Analysis).filter(Analysis.id == analysis_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return row
