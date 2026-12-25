from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.entities import to_camel

Category = Literal["readme", "api", "architecture", "database", "setup", "technical"]
Status = Literal["up_to_date", "outdated", "draft", "archived"]


class DocumentVersionRead(BaseModel):
    model_config = ConfigDict(
        from_attributes=True, populate_by_name=True, alias_generator=to_camel
    )

    id: UUID
    document_id: UUID
    version_number: int
    content: str
    change_summary: str
    commit_sha: str | None
    created_at: datetime


class DocumentFields(BaseModel):
    model_config = ConfigDict(populate_by_name=True, alias_generator=to_camel)

    title: str = Field(min_length=1, max_length=200)
    repository_id: str = Field(min_length=1, max_length=200)
    category: Category
    status: Status = "draft"
    content: str = Field(min_length=1)
    latest_commit_sha: str | None = Field(default=None, max_length=64)
    related_analysis_id: str | None = Field(default=None, max_length=200)
    related_report_id: str | None = Field(default=None, max_length=200)
    source_key: str | None = Field(default=None, max_length=300)


class DocumentCreate(DocumentFields):
    change_summary: str = Field(default="Document created", min_length=1, max_length=500)
    versions: list["DocumentVersionCreate"] | None = None


class DocumentUpdate(DocumentFields):
    change_summary: str = Field(default="Content updated", min_length=1, max_length=500)


class DocumentVersionCreate(BaseModel):
    model_config = ConfigDict(populate_by_name=True, alias_generator=to_camel)

    content: str = Field(min_length=1)
    change_summary: str = Field(min_length=1, max_length=500)
    commit_sha: str | None = Field(default=None, max_length=64)
    version_number: int | None = Field(default=None, ge=1)
    created_at: datetime | None = None


class TechnicalDocumentRead(DocumentFields):
    model_config = ConfigDict(
        from_attributes=True, populate_by_name=True, alias_generator=to_camel
    )

    id: UUID
    created_at: datetime
    updated_at: datetime
    versions: list[DocumentVersionRead]
