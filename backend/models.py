from sqlalchemy import Column, String, Integer, Text, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime

from database import Base


class Project(Base):
    __tablename__ = "projects"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, nullable=False)
    location = Column(String)
    client_name = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)

    files = relationship("UploadedFile", back_populates="project")


class UploadedFile(Base):
    __tablename__ = "uploaded_files"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    filename = Column(String, nullable=False)
    original_filename = Column(String, nullable=False)
    file_type = Column(String, nullable=False)
    file_size = Column(Integer)
    upload_date = Column(DateTime, default=datetime.utcnow)
    extracted_text = Column(Text)
    status = Column(String, default="uploaded")  # uploaded | processing | analyzed | error
    error_message = Column(Text)
    project_id = Column(UUID(as_uuid=True), ForeignKey("projects.id", ondelete="SET NULL"), nullable=True)

    project = relationship("Project", back_populates="files")
    analyses = relationship("Analysis", back_populates="file", cascade="all, delete-orphan")


class Analysis(Base):
    __tablename__ = "analyses"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    file_id = Column(UUID(as_uuid=True), ForeignKey("uploaded_files.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    document_type = Column(String)
    project_name = Column(String)
    urgent_items = Column(JSONB, default=list)
    overdue_items = Column(JSONB, default=list)
    waiting_on_someone = Column(JSONB, default=list)
    project_risks = Column(JSONB, default=list)
    weekly_summary = Column(Text)
    suggested_followups = Column(JSONB, default=list)
    key_dates = Column(JSONB, default=list)
    raw_response = Column(Text)

    file = relationship("UploadedFile", back_populates="analyses")
