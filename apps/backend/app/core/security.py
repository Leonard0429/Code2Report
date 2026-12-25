from secrets import compare_digest

from fastapi import Header, HTTPException, status

from app.core.config import get_settings


def require_b01_api_token(
    token: str | None = Header(default=None, alias="X-Code2Report-Token"),
) -> None:
    expected_token = get_settings().b01_api_token
    if expected_token is None or not expected_token.get_secret_value():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="B01 API authentication is not configured",
        )

    expected_value = expected_token.get_secret_value().encode("utf-8")
    provided_value = token.encode("utf-8") if token is not None else b""
    if not compare_digest(provided_value, expected_value):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid API token",
        )
