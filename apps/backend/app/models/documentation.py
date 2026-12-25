from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, String, Text, UniqueConstraint, func
from sqlalchemy.dialects.postgresql import UUID as PGUUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class TechnicalDocument(Base):
    __tablename__ = "technical_documents"
    __table_args__ = (
        CheckConstraint(
            "category IN ('readme', 'api', 'architecture', 'database', 'setup', 'technical')",
            name="ck_technical_documents_category",
        ),
        CheckConstraint(
            "status IN ('up_to_date', 'outdated', 'draft', 'archived')",
            name="ck_technical_documents_status",
        ),
    )

    id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), primary_key=True, default=uuid4)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    repository_id: Mapped[str] = mapped_column(
        String(200), ForeignKey("repositories.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    category: Mapped[str] = mapped_column(String(32), nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="draft")
    content: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )
    latest_commit_sha: Mapped[str | None] = mapped_column(String(64))
    related_analysis_id: Mapped[str | None] = mapped_column(
        String(200), ForeignKey("analyses.id", ondelete="SET NULL")
    )
    related_report_id: Mapped[str | None] = mapped_column(
        String(200), ForeignKey("technical_reports.id", ondelete="SET NULL")
    )
    source_key: Mapped[str | None] = mapped_column(String(300), unique=True)
    versions: Mapped[list["DocumentVersion"]] = relationship(
        back_populates="document",
        cascade="all, delete-orphan",
        order_by="DocumentVersion.version_number",
        lazy="selectin",
    )
    repository: Mapped["Repository"] = relationship(back_populates="documents")
    related_analysis: Mapped["Analysis | None"] = relationship(back_populates="documents")
    related_report: Mapped["TechnicalReport | None"] = relationship(back_populates="documents")


class DocumentVersion(Base):
    __tablename__ = "document_versions"
    __table_args__ = (
        CheckConstraint("version_number > 0", name="ck_document_versions_number_positive"),
        UniqueConstraint(
            "document_id", "version_number", name="uq_document_versions_document_number"
        ),
    )

    id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), primary_key=True, default=uuid4)
    document_id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("technical_documents.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    version_number: Mapped[int] = mapped_column(nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    change_summary: Mapped[str] = mapped_column(String(500), nullable=False)
    commit_sha: Mapped[str | None] = mapped_column(String(64))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    document: Mapped[TechnicalDocument] = relationship(back_populates="versions")
