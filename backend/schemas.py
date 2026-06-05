from pydantic import BaseModel
from typing import Optional, List, Any
from datetime import datetime
from uuid import UUID


class ProjectCreate(BaseModel):
    name: str
    location: Optional[str] = None
    client_name: Optional[str] = None


class ProjectResponse(BaseModel):
    id: UUID
    name: str
    location: Optional[str] = None
    client_name: Optional[str] = None
    created_at: datetime
    file_count: int = 0

    model_config = {"from_attributes": True}


class FileUploadResponse(BaseModel):
    id: UUID
    filename: str
    original_filename: str
    file_type: str
    file_size: int
    upload_date: datetime
    status: str
    project_id: Optional[UUID] = None

    model_config = {"from_attributes": True}


class FileListItem(BaseModel):
    id: UUID
    original_filename: str
    file_type: str
    file_size: int
    upload_date: datetime
    status: str
    has_analysis: bool
    error_message: Optional[str] = None
    project_id: Optional[UUID] = None

    model_config = {"from_attributes": True}


class AnalysisResponse(BaseModel):
    id: UUID
    file_id: UUID
    created_at: datetime
    document_type: Optional[str] = None
    project_name: Optional[str] = None
    urgent_items: List[Any] = []
    overdue_items: List[Any] = []
    waiting_on_someone: List[Any] = []
    project_risks: List[Any] = []
    weekly_summary: Optional[str] = None
    suggested_followups: List[Any] = []
    key_dates: List[Any] = []

    model_config = {"from_attributes": True}


class DashboardResponse(BaseModel):
    total_files: int
    analyzed_files: int
    urgent_count: int
    overdue_count: int
    waiting_count: int
    risk_count: int
    analyses: List[AnalysisResponse]
