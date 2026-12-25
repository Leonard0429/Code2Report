from functools import lru_cache

from pydantic import Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: SecretStr = Field(validation_alias="DATABASE_URL")
    frontend_origins: str = Field(
        default="http://localhost:5173",
        validation_alias="FRONTEND_ORIGINS",
    )
    b01_api_token: SecretStr | None = Field(
        default=None,
        validation_alias="B01_API_TOKEN",
    )

    model_config = SettingsConfigDict(
        env_file=(".env", "apps/backend/.env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @field_validator("database_url")
    @classmethod
    def require_postgres_ssl(cls, value: SecretStr) -> SecretStr:
        url = value.get_secret_value()
        for standard_scheme in ("postgres://", "postgresql://"):
            if url.startswith(standard_scheme):
                url = "postgresql+psycopg://" + url.removeprefix(standard_scheme)
                value = SecretStr(url)
                break
        if not url.startswith("postgresql+psycopg://"):
            raise ValueError("DATABASE_URL must be a PostgreSQL connection URL")
        if "sslmode=require" not in url:
            raise ValueError("DATABASE_URL must include sslmode=require for Aiven")
        return value

    @property
    def allowed_frontend_origins(self) -> list[str]:
        return [
            origin.strip()
            for origin in self.frontend_origins.split(",")
            if origin.strip()
        ]


@lru_cache
def get_settings() -> Settings:
    return Settings()
