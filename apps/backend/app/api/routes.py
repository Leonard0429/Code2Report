from uuid import UUID
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import Analysis, Repository, TechnicalDocument, TechnicalReport
from app.models.documentation import DocumentVersion
from app.schemas.documentation import (
    DocumentCreate,
    DocumentUpdate,
    TechnicalDocumentRead,
)
from app.schemas.documentation import DocumentVersionCreate, DocumentVersionRead
from app.api.entity_routes import router as entity_router

router = APIRouter(prefix="/api/v1", tags=["documentation"])
router.include_router(entity_router)


@router.get("/health")
def health_check(db: Session = Depends(get_db)) -> dict[str, str]:
    db.execute(select(1))
    return {"status": "ok", "database": "connected"}


@router.get("/documents", response_model=list[TechnicalDocumentRead])
def list_documents(
    repository_id: str | None = None,
    category: str | None = None,
    document_status: str | None = Query(default=None, alias="status"),
    search: str | None = Query(default=None, max_length=200),
    db: Session = Depends(get_db),
) -> list[TechnicalDocument]:
    statement = select(TechnicalDocument)
    if repository_id:
        statement = statement.where(TechnicalDocument.repository_id == repository_id)
    if category:
        statement = statement.where(TechnicalDocument.category == category)
    if document_status:
        statement = statement.where(TechnicalDocument.status == document_status)
    if search:
        statement = statement.where(TechnicalDocument.title.ilike(f"%{search}%"))
    statement = statement.order_by(TechnicalDocument.updated_at.desc())
    return list(db.scalars(statement).all())


@router.post(
    "/documents",
    response_model=TechnicalDocumentRead,
    status_code=status.HTTP_201_CREATED,
)
def create_document(
    payload: DocumentCreate, db: Session = Depends(get_db)
) -> TechnicalDocument:
    if input_source_key := payload.source_key:
        existing = db.scalar(
            select(TechnicalDocument).where(TechnicalDocument.source_key == input_source_key)
        )
        if existing is not None:
            return existing
    if db.get(Repository, payload.repository_id) is None:
        raise HTTPException(status_code=404, detail="Repository not found")
    if payload.related_analysis_id and db.get(Analysis, payload.related_analysis_id) is None:
        raise HTTPException(status_code=404, detail="Related analysis not found")
    if payload.related_report_id and db.get(TechnicalReport, payload.related_report_id) is None:
        raise HTTPException(status_code=404, detail="Related report not found")
    document = TechnicalDocument(
        title=payload.title.strip(),
        repository_id=payload.repository_id.strip(),
        category=payload.category,
        status=payload.status,
        content=payload.content,
        latest_commit_sha=payload.latest_commit_sha,
        related_analysis_id=payload.related_analysis_id,
        related_report_id=payload.related_report_id,
        source_key=payload.source_key,
    )
    snapshots = payload.versions or [
        DocumentVersionCreate(
            version_number=1,
            content=payload.content,
            change_summary=payload.change_summary.strip(),
            commit_sha=payload.latest_commit_sha,
        )
    ]
    for index, snapshot in enumerate(snapshots, start=1):
        document.versions.append(
            DocumentVersion(
                version_number=snapshot.version_number or index,
                content=snapshot.content,
                change_summary=snapshot.change_summary.strip(),
                commit_sha=snapshot.commit_sha,
                created_at=snapshot.created_at,
            )
        )
    db.add(document)
    db.commit()
    db.refresh(document)
    return document


@router.get("/documents/{document_id}", response_model=TechnicalDocumentRead)
def get_document(document_id: UUID, db: Session = Depends(get_db)) -> TechnicalDocument:
    document = db.get(TechnicalDocument, document_id)
    if document is None:
        raise HTTPException(status_code=404, detail="Document not found")
    return document


@router.put("/documents/{document_id}", response_model=TechnicalDocumentRead)
def update_document(
    document_id: UUID,
    payload: DocumentUpdate,
    db: Session = Depends(get_db),
) -> TechnicalDocument:
    document = db.get(TechnicalDocument, document_id)
    if document is None:
        raise HTTPException(status_code=404, detail="Document not found")
    if db.get(Repository, payload.repository_id) is None:
        raise HTTPException(status_code=404, detail="Repository not found")
    if payload.related_analysis_id and db.get(Analysis, payload.related_analysis_id) is None:
        raise HTTPException(status_code=404, detail="Related analysis not found")
    if payload.related_report_id and db.get(TechnicalReport, payload.related_report_id) is None:
        raise HTTPException(status_code=404, detail="Related report not found")

    content_changed = document.content != payload.content
    document.title = payload.title.strip()
    document.repository_id = payload.repository_id.strip()
    document.category = payload.category
    document.status = payload.status
    document.content = payload.content
    document.latest_commit_sha = payload.latest_commit_sha
    document.related_analysis_id = payload.related_analysis_id
    document.related_report_id = payload.related_report_id
    if payload.source_key is not None:
        document.source_key = payload.source_key
    if content_changed:
        document.versions.append(
            DocumentVersion(
                version_number=max(
                    (version.version_number for version in document.versions),
                    default=0,
                )
                + 1,
                content=payload.content,
                change_summary=payload.change_summary.strip(),
                commit_sha=payload.latest_commit_sha,
            )
        )
    db.commit()
    db.refresh(document)
    return document


@router.get(
    "/documents/{document_id}/versions", response_model=list[DocumentVersionRead]
)
def list_document_versions(
    document_id: UUID, db: Session = Depends(get_db)
) -> list[DocumentVersion]:
    document = db.get(TechnicalDocument, document_id)
    if document is None:
        raise HTTPException(status_code=404, detail="Document not found")
    return list(document.versions)


@router.post(
    "/documents/{document_id}/versions",
    response_model=DocumentVersionRead,
    status_code=status.HTTP_201_CREATED,
)
def create_document_version(
    document_id: UUID,
    payload: DocumentVersionCreate,
    db: Session = Depends(get_db),
) -> DocumentVersion:
    document = db.get(TechnicalDocument, document_id)
    if document is None:
        raise HTTPException(status_code=404, detail="Document not found")
    version = DocumentVersion(
        document_id=document_id,
        version_number=max(
            (item.version_number for item in document.versions), default=0
        )
        + 1,
        content=payload.content,
        change_summary=payload.change_summary,
        commit_sha=payload.commit_sha,
    )
    document.content = payload.content
    document.latest_commit_sha = payload.commit_sha
    document.updated_at = datetime.now(timezone.utc)
    db.add(version)
    db.commit()
    db.refresh(version)
    return version


@router.delete("/documents/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
def archive_document(document_id: UUID, db: Session = Depends(get_db)) -> Response:
    document = db.get(TechnicalDocument, document_id)
    if document is None:
        raise HTTPException(status_code=404, detail="Document not found")
    document.status = "archived"
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
