from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    auth_url: str = Field(default="", validation_alias="GOJO_AUTH_URL")
    auth_public_key: SecretStr = Field(default=SecretStr(""), validation_alias="GOJO_AUTH_PUBLIC_KEY")
    google_api_key: SecretStr = Field(default=SecretStr(""), validation_alias="GOOGLE_API_KEY")
    model: str = Field(default="", validation_alias="GOJO_MODEL")
    enable_live_ai: bool = Field(default=False, validation_alias="GOJO_ENABLE_LIVE_AI")
    openrouter_api_key: SecretStr = Field(default=SecretStr(""), validation_alias="OPENROUTER_API_KEY")
    openrouter_model: str = Field(default="", validation_alias="GOJO_OPENROUTER_MODEL")
    enable_openrouter_fallback: bool = Field(default=False, validation_alias="GOJO_ENABLE_OPENROUTER_FALLBACK")
    allowed_origins: str = Field(default="http://localhost:8080", validation_alias="GOJO_ALLOWED_ORIGINS")
    request_timeout_seconds: int = Field(default=60, ge=1, le=120, validation_alias="GOJO_REQUEST_TIMEOUT_SECONDS")

    @property
    def ai_ready(self) -> bool:
        return bool(self.enable_live_ai and self.model and self.google_api_key.get_secret_value())

    @property
    def openrouter_fallback_ready(self) -> bool:
        return bool(
            self.enable_live_ai
            and self.enable_openrouter_fallback
            and self.openrouter_model
            and self.openrouter_api_key.get_secret_value()
        )
