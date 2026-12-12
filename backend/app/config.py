from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(BASE_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    MONGODB_URL: str = ""
    MONGODB_DATABASE: str = "campusflow"

    JWT_SECRET_KEY: str = "campusflow-dev-secret-key-change-in-prod"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 1440

    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173,https://frontend-git-main-dwaipayan21s-projects.vercel.app"
    UPLOAD_DIR: str = "uploads"

    SEED_DEMO_USERS: bool = True
    DEMO_ADMIN_EMAIL: str = "admin@campusflow.edu"
    DEMO_ADMIN_PASSWORD: str = "Admin@123"
    DEMO_STUDENT_EMAIL: str = "student@campusflow.edu"
    DEMO_STUDENT_PASSWORD: str = "Student@123"

    # Adaption AI (primary triage provider)
    ADAPTION_API_KEY: str = ""
    ADAPTION_MODEL: str = "deepseek-v4-flash"

    # Legacy TrueFoundry settings (kept temporarily for compatibility)
    TRUEFOUNDRY_API_KEY: str = ""
    TRUEFOUNDRY_BASE_URL: str = ""
    TRUEFOUNDRY_MODEL: str = ""

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]

    @property
    def upload_path(self) -> Path:
        p = Path(self.UPLOAD_DIR)
        if not p.is_absolute():
            p = BASE_DIR / p
        p.mkdir(parents=True, exist_ok=True)
        return p


settings = Settings()
