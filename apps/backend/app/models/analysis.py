from datetime import datetime
from typing import Any

from sqlalchemy import Boolean, DateTime, ForeignKey, String, false, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Analysis(Base):
    __tablename__ = "analyses"

    id: Mapped[str] = mapped_column(String(200), primary_key=True)
    repository_id: Mapped[str] = mapped_column(
        String(200), ForeignKey("repositories.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    commit_id: Mapped[str] = mapped_column(String(200), nullable=False)
    analysis_status: Mapped[str] = mapped_column(String(40), nullable=False)
    generated_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    b01_json: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    data: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    is_placeholder: Mapped[bool] = mapped_column(Boolean, default=False, server_default=false(), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    repository: Mapped["Repository"] = relationship(back_populates="analyses")
    reports: Mapped[list["TechnicalReport"]] = relationship(back_populates="analysis")
    documents: Mapped[list["TechnicalDocument"]] = relationship(back_populates="related_analysis")
