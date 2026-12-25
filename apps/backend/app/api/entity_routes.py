from datetime import datetime, timezone
from hashlib import sha256
from typing import Any
from urllib.parse import urlsplit

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import Analysis, Repository, TechnicalDocument, TechnicalReport
from app.core.security import require_b01_api_token
from app.schemas.entities import AnalysisWrite, ReportWrite, RepositoryWrite

router = APIRouter(tags=["data integration"])


def _record(model: Any) -> dict[str, Any]:
    return model.data


def _repository_record(repository: Repository) -> dict[str, Any]:
    record = dict(repository.data)
    record["createdAt"] = repository.created_at.isoformat()
    record["updatedAt"] = repository.updated_at.isoformat()
    return record


def _conflict(message: str) -> HTTPException:
    return HTTPException(status_code=status.HTTP_409_CONFLICT, detail=message)


def _save_repository(model: Repository, record: dict[str, Any]) -> None:
    model.owner = str(record.get("owner") or "unknown")
    model.name = str(record.get("name") or model.id)
    model.url = str(record.get("url") or f"legacy://{model.id}")
    model.default_branch = str(record.get("defaultBranch") or record.get("default_branch") or "main")
    model.visibility = str(record.get("visibility") or "private")
    model.data = record
    model.is_placeholder = False


@router.get("/repositories", response_model=list[dict[str, Any]])
def list_repositories(db: Session = Depends(get_db)) -> list[dict[str, Any]]:
    rows = db.scalars(select(Repository).order_by(Repository.name)).all()
    return [_repository_record(row) for row in rows]


@router.post("/repositories", status_code=status.HTTP_201_CREATED)
def create_repository(payload: RepositoryWrite, db: Session = Depends(get_db)) -> dict[str, Any]:
    existing = db.get(Repository, payload.id)
    if existing is not None:
        if existing.is_placeholder:
            _save_repository(existing, payload.record)
            db.commit()
            db.refresh(existing)
            return _repository_record(existing)
        raise _conflict("Repository already exists")
    repository = Repository(id=payload.id, owner="", name="", url="", default_branch="main", visibility="private", data={})
    _save_repository(repository, payload.record)
    db.add(repository)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise _conflict("Repository URL is already in use") from None
    db.refresh(repository)
    return _repository_record(repository)


@router.get("/repositories/{repository_id}")
def get_repository(repository_id: str, db: Session = Depends(get_db)) -> dict[str, Any]:
    repository = db.get(Repository, repository_id)
    if repository is None:
        raise HTTPException(status_code=404, detail="Repository not found")
    return _repository_record(repository)


@router.put("/repositories/{repository_id}")
def update_repository(repository_id: str, payload: RepositoryWrite, db: Session = Depends(get_db)) -> dict[str, Any]:
    repository = db.get(Repository, repository_id)
    if repository is None:
        raise HTTPException(status_code=404, detail="Repository not found")
    if payload.id != repository_id:
        raise HTTPException(status_code=422, detail="Path and record IDs must match")
    _save_repository(repository, payload.record)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise _conflict("Repository URL is already in use") from None
    db.refresh(repository)
    return _repository_record(repository)


@router.delete("/repositories/{repository_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_repository(repository_id: str, db: Session = Depends(get_db)) -> Response:
    repository = db.get(Repository, repository_id)
    if repository is None:
        raise HTTPException(status_code=404, detail="Repository not found")
    has_dependents = any(
        db.scalar(select(func.count()).select_from(model).where(model.repository_id == repository_id))
        for model in (Analysis, TechnicalReport, TechnicalDocument)
    )
    if has_dependents:
        raise _conflict("Repository is still referenced by analyses, reports, or documents")
    db.delete(repository)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


def _save_analysis(model: Analysis, payload: AnalysisWrite) -> None:
    model.repository_id = payload.repository_id
    model.commit_id = payload.commit_id
    model.analysis_status = payload.analysis_status
    model.generated_at = payload.generated_at
    model.b01_json = payload.b01_json
    model.data = payload.record
    model.is_placeholder = False


@router.get("/analyses", response_model=list[dict[str, Any]])
def list_analyses(repository_id: str | None = None, db: Session = Depends(get_db)) -> list[dict[str, Any]]:
    statement = select(Analysis).order_by(Analysis.generated_at.desc().nullslast())
    if repository_id:
        statement = statement.where(Analysis.repository_id == repository_id)
    return [_record(row) for row in db.scalars(statement).all()]


@router.post("/analyses", status_code=status.HTTP_201_CREATED)
def create_analysis(payload: AnalysisWrite, db: Session = Depends(get_db)) -> dict[str, Any]:
    existing = db.get(Analysis, payload.id)
    if existing is not None:
        if existing.is_placeholder:
            _save_analysis(existing, payload)
            db.commit()
            return existing.data
        raise _conflict("Analysis already exists")
    if db.get(Repository, payload.repository_id) is None:
        raise HTTPException(status_code=404, detail="Repository not found")
    analysis = Analysis(id=payload.id, repository_id=payload.repository_id, commit_id=payload.commit_id,
                        analysis_status=payload.analysis_status, generated_at=payload.generated_at,
                        b01_json=payload.b01_json, data=payload.record)
    db.add(analysis)
    db.commit()
    return analysis.data


def _normalise_repository_reference(value: str) -> str:
    reference = value.strip().removesuffix(".git").strip("/").lower()
    if "://" in reference:
        reference = urlsplit(reference).path.strip("/").removesuffix(".git").lower()
    return reference


def _resolve_b01_repository(reference: str, db: Session) -> Repository:
    """Resolve B01's owner/name or GitHub URL to an existing repository record."""
    normalized = _normalise_repository_reference(reference)
    matches: list[Repository] = []
    for repository in db.scalars(select(Repository)).all():
        data = repository.data or {}
        owner = str(data.get("owner") or repository.owner)
        name = str(data.get("name") or repository.name)
        values = {
            _normalise_repository_reference(repository.url),
            _normalise_repository_reference(f"{owner}/{name}"),
        }
        if normalized == name.lower():
            values.add(name.lower())
        if normalized in values:
            matches.append(repository)

    if not matches:
        raise HTTPException(status_code=404, detail="Repository not found for B01 analysis")
    if len(matches) > 1:
        raise HTTPException(status_code=409, detail="Repository reference is ambiguous")
    return matches[0]


@router.post(
    "/analyses/b01",
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_b01_api_token)],
)
def persist_b01_analysis(payload: dict[str, Any], db: Session = Depends(get_db)) -> dict[str, Any]:
    """Persist the existing B01 output (or C01 envelope) without reshaping its JSONB value."""
    b01_json = payload.get("raw_result", payload)
    if not isinstance(b01_json, dict):
        raise HTTPException(status_code=422, detail="B01 output must be a JSON object")

    required = ("agent", "event", "repository", "commit_id", "commit_message", "analysis_status", "summary", "agents", "findings", "metadata")
    missing = [key for key in required if key not in b01_json]
    if missing:
        raise HTTPException(status_code=422, detail=f"B01 output is missing required fields: {', '.join(missing)}")
    if not isinstance(b01_json["analysis_status"], str) or b01_json["analysis_status"] not in {"completed", "partially_completed", "failed"}:
        raise HTTPException(status_code=422, detail="Unsupported B01 analysis status")
    if not isinstance(b01_json["agents"], dict) or not isinstance(b01_json["findings"], list) or not isinstance(b01_json["metadata"], dict):
        raise HTTPException(status_code=422, detail="B01 agents, findings, and metadata have invalid types")
    for specialist_name in ("agent_2_1", "agent_2_2"):
        specialist = b01_json["agents"].get(specialist_name)
        if specialist is not None and (
            not isinstance(specialist, dict)
            or not isinstance(specialist.get("status"), str)
            or specialist.get("status") not in {"success", "failed", "not_implemented"}
        ):
            raise HTTPException(status_code=422, detail=f"Invalid {specialist_name} status")

    commit_id = str(b01_json["commit_id"]).strip()
    commit_message = str(b01_json["commit_message"])
    repository_reference = str(b01_json["repository"])
    if not commit_id or not repository_reference:
        raise HTTPException(status_code=422, detail="B01 repository and commit ID must be non-empty")
    repository = _resolve_b01_repository(repository_reference, db)
    identity = sha256(f"{repository.id}:{commit_id}".encode("utf-8")).hexdigest()
    analysis_id = f"b01-{identity}"
    existing = db.get(Analysis, analysis_id)
    if existing is not None:
        return existing.data

    generated_at = payload.get("generated_at")
    if generated_at is None:
        generated_at_value = datetime.now(timezone.utc)
    elif isinstance(generated_at, datetime):
        generated_at_value = generated_at
    elif isinstance(generated_at, str):
        try:
            generated_at_value = datetime.fromisoformat(generated_at.replace("Z", "+00:00"))
        except ValueError:
            raise HTTPException(status_code=422, detail="generated_at must be an ISO 8601 timestamp") from None
    else:
        raise HTTPException(status_code=422, detail="generated_at must be an ISO 8601 timestamp")
    if generated_at_value.tzinfo is None:
        generated_at_value = generated_at_value.replace(tzinfo=timezone.utc)
    generated_at_text = generated_at_value.isoformat()
    metadata = b01_json.get("metadata") or {}
    commit_information: dict[str, Any] = {
        "github_url": f"{repository.url.rstrip('/')}/commit/{commit_id}",
    }
    for key in ("author", "timestamp"):
        if metadata.get(key) is not None:
            commit_information[key] = metadata[key]
    record = {
        "id": analysis_id,
        "project": "Code2Report",
        "agent_id": "AGENT_2",
        "agent_name": str(b01_json["agent"]),
        "analysis_status": b01_json["analysis_status"],
        "repository": repository_reference,
        "commit_id": commit_id,
        "commit_message": commit_message,
        "summary": b01_json["summary"],
        "agents": b01_json["agents"],
        "findings": b01_json["findings"],
        "limitations": b01_json.get("limitations", []),
        "generated_at": generated_at_text,
        "raw_result": b01_json,
        "repository_id": repository.id,
        "commit_information": commit_information,
    }
    analysis = Analysis(
        id=analysis_id,
        repository_id=repository.id,
        commit_id=commit_id,
        analysis_status=b01_json["analysis_status"],
        generated_at=generated_at_value,
        b01_json=b01_json,
        data=record,
    )
    db.add(analysis)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        existing = db.get(Analysis, analysis_id)
        if existing is not None:
            return existing.data
        raise _conflict("Could not persist B01 analysis") from None
    return record


@router.get("/analyses/{analysis_id}")
def get_analysis(analysis_id: str, db: Session = Depends(get_db)) -> dict[str, Any]:
    analysis = db.get(Analysis, analysis_id)
    if analysis is None:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return analysis.data


@router.put("/analyses/{analysis_id}")
def update_analysis(analysis_id: str, payload: AnalysisWrite, db: Session = Depends(get_db)) -> dict[str, Any]:
    analysis = db.get(Analysis, analysis_id)
    if analysis is None:
        raise HTTPException(status_code=404, detail="Analysis not found")
    if payload.id != analysis_id:
        raise HTTPException(status_code=422, detail="Path and record IDs must match")
    if db.get(Repository, payload.repository_id) is None:
        raise HTTPException(status_code=404, detail="Repository not found")
    _save_analysis(analysis, payload)
    db.commit()
    return analysis.data


@router.delete("/analyses/{analysis_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_analysis(analysis_id: str, db: Session = Depends(get_db)) -> Response:
    analysis = db.get(Analysis, analysis_id)
    if analysis is None:
        raise HTTPException(status_code=404, detail="Analysis not found")
    has_dependents = db.scalar(select(func.count()).select_from(TechnicalReport).where(TechnicalReport.analysis_id == analysis_id))
    has_documents = db.scalar(select(func.count()).select_from(TechnicalDocument).where(TechnicalDocument.related_analysis_id == analysis_id))
    if has_dependents or has_documents:
        raise _conflict("Analysis is still referenced by reports or documents")
    db.delete(analysis)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


def _save_report(model: TechnicalReport, payload: ReportWrite) -> None:
    model.repository_id = payload.repository_id
    model.analysis_id = payload.analysis_id
    model.report_type = payload.report_type
    model.status = payload.status
    model.data = payload.record
    model.is_placeholder = False


@router.get("/reports", response_model=list[dict[str, Any]])
def list_reports(repository_id: str | None = None, db: Session = Depends(get_db)) -> list[dict[str, Any]]:
    statement = select(TechnicalReport).order_by(TechnicalReport.updated_at.desc())
    if repository_id:
        statement = statement.where(TechnicalReport.repository_id == repository_id)
    return [_record(row) for row in db.scalars(statement).all()]


@router.post("/reports", status_code=status.HTTP_201_CREATED)
def create_report(payload: ReportWrite, db: Session = Depends(get_db)) -> dict[str, Any]:
    existing = db.get(TechnicalReport, payload.id)
    if existing is not None:
        if existing.is_placeholder:
            _save_report(existing, payload)
            db.commit()
            return existing.data
        raise _conflict("Report already exists")
    if db.get(Repository, payload.repository_id) is None:
        raise HTTPException(status_code=404, detail="Repository not found")
    if db.get(Analysis, payload.analysis_id) is None:
        raise HTTPException(status_code=404, detail="Analysis not found")
    report = TechnicalReport(id=payload.id, repository_id=payload.repository_id,
                             analysis_id=payload.analysis_id, report_type=payload.report_type,
                             status=payload.status, data=payload.record)
    db.add(report)
    db.commit()
    return report.data


@router.get("/reports/{report_id}")
def get_report(report_id: str, db: Session = Depends(get_db)) -> dict[str, Any]:
    report = db.get(TechnicalReport, report_id)
    if report is None:
        raise HTTPException(status_code=404, detail="Report not found")
    return report.data


@router.put("/reports/{report_id}")
def update_report(report_id: str, payload: ReportWrite, db: Session = Depends(get_db)) -> dict[str, Any]:
    report = db.get(TechnicalReport, report_id)
    if report is None:
        raise HTTPException(status_code=404, detail="Report not found")
    if payload.id != report_id:
        raise HTTPException(status_code=422, detail="Path and record IDs must match")
    if db.get(Repository, payload.repository_id) is None:
        raise HTTPException(status_code=404, detail="Repository not found")
    if db.get(Analysis, payload.analysis_id) is None:
        raise HTTPException(status_code=404, detail="Analysis not found")
    _save_report(report, payload)
    db.commit()
    return report.data


@router.delete("/reports/{report_id}", status_code=status.HTTP_204_NO_CONTENT)
def archive_report(report_id: str, db: Session = Depends(get_db)) -> Response:
    report = db.get(TechnicalReport, report_id)
    if report is None:
        raise HTTPException(status_code=404, detail="Report not found")
    record = dict(report.data)
    record["status"] = "archived"
    metadata = dict(record.get("metadata") or {})
    metadata["updatedAt"] = datetime.now(timezone.utc).isoformat()
    record["metadata"] = metadata
    report.data = record
    report.status = "archived"
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
