from decimal import Decimal
from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    auth_url: str = Field(default="", validation_alias="GOJO_AUTH_URL")
    auth_public_key: SecretStr = Field(default=SecretStr(""), validation_alias="GOJO_AUTH_PUBLIC_KEY")
    google_api_key: SecretStr = Field(default=SecretStr(""), validation_alias="GOOGLE_API_KEY")
    model: str = Field(default="", validation_alias="GOJO_MODEL")
    enable_live_ai: bool = Field(default=False, validation_alias="GOJO_ENABLE_LIVE_AI")
    allowed_origins: str = Field(default="http://localhost:8080", validation_alias="GOJO_ALLOWED_ORIGINS")
    request_timeout_seconds: int = Field(default=60, ge=1, le=120, validation_alias="GOJO_REQUEST_TIMEOUT_SECONDS")

    apify_token: SecretStr = Field(default=SecretStr(""), validation_alias="APIFY_TOKEN")
    apify_enabled: bool = Field(default=False, validation_alias="APIFY_ENABLED")
    apify_web_research_actor: str = Field(default="", validation_alias="APIFY_WEB_RESEARCH_ACTOR")
    apify_competitor_actor: str = Field(default="", validation_alias="APIFY_COMPETITOR_ACTOR")
    apify_product_actor: str = Field(default="", validation_alias="APIFY_PRODUCT_ACTOR")
    apify_content_actor: str = Field(default="", validation_alias="APIFY_CONTENT_ACTOR")
    apify_max_total_charge_usd: Decimal = Field(default=Decimal("0.05"), gt=0, le=Decimal("1.00"), validation_alias="APIFY_MAX_TOTAL_CHARGE_USD")
    apify_max_items: int = Field(default=20, ge=1, le=25, validation_alias="APIFY_MAX_ITEMS")
    apify_run_timeout_seconds: int = Field(default=90, ge=10, le=120, validation_alias="APIFY_RUN_TIMEOUT_SECONDS")

    @property
    def ai_ready(self) -> bool:
        return bool(self.enable_live_ai and self.model and self.google_api_key.get_secret_value())

    @property
    def apify_ready(self) -> bool:
        return bool(self.apify_enabled and self.apify_token.get_secret_value())
