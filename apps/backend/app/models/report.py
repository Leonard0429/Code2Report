from datetime import datetime
from typing import Any

from sqlalchemy import Boolean, DateTime, ForeignKey, String, false, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class TechnicalReport(Base):
    __tablename__ = "technical_reports"

    id: Mapped[str] = mapped_column(String(200), primary_key=True)
    repository_id: Mapped[str] = mapped_column(
        String(200), ForeignKey("repositories.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    analysis_id: Mapped[str] = mapped_column(
        String(200), ForeignKey("analyses.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    report_type: Mapped[str] = mapped_column(String(64), nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False)
    data: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    is_placeholder: Mapped[bool] = mapped_column(Boolean, default=False, server_default=false(), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )

    repository: Mapped["Repository"] = relationship(back_populates="reports")
    analysis: Mapped["Analysis"] = relationship(back_populates="reports")
    documents: Mapped[list["TechnicalDocument"]] = relationship(back_populates="related_report")
