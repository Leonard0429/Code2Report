from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


def to_camel(value: str) -> str:
    head, *tail = value.split("_")
    return head + "".join(part.title() for part in tail)


class EntityRecord(BaseModel):
    model_config = ConfigDict(populate_by_name=True, alias_generator=to_camel)

    id: str = Field(min_length=1, max_length=200)
    record: dict[str, Any]


class RepositoryWrite(EntityRecord):
    pass


class AnalysisWrite(EntityRecord):
    repository_id: str = Field(min_length=1, max_length=200)
    commit_id: str = Field(min_length=1, max_length=200)
    analysis_status: str = Field(min_length=1, max_length=40)
    generated_at: datetime | None = None
    b01_json: dict[str, Any]


class ReportWrite(EntityRecord):
    repository_id: str = Field(min_length=1, max_length=200)
    analysis_id: str = Field(min_length=1, max_length=200)
    report_type: str = Field(min_length=1, max_length=64)
    status: str = Field(min_length=1, max_length=32)
