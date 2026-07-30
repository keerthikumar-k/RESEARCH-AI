import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    MONGODB_URL: str
    MONGODB_DB: str = "researchconnect"
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    XAI_API_KEY: str = ""
    GROK_API_KEY: str = ""
    GROK_MODEL: str = "grok-2-latest"
    SCHOLAR_USER_ID: str = "z9ghBZ0AAAAJ"

    @property
    def effective_xai_key(self) -> str:
        return self.XAI_API_KEY or self.GROK_API_KEY or os.getenv("XAI_API_KEY", "")

    class Config:
        env_file = ".env"
        extra = "allow"

settings = Settings()
