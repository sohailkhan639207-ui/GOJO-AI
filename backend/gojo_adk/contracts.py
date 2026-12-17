from typing import Literal
from uuid import UUID
from pydantic import BaseModel, ConfigDict, Field


class Contract(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)


class AgentDefinition(Contract):
    department_slug: str
    name: str
    slug: str
    purpose: str
    inputs: tuple[str, ...]
    outputs: tuple[str, ...]
    provider_required: str
    text_supported: bool = False


class DepartmentDefinition(Contract):
    name: str
    slug: str
    description: str
    agents: tuple[AgentDefinition, ...]


class RunRequest(Contract):
    agent_slug: str = Field(min_length=1, max_length=80, pattern=r"^[a-z0-9-]+$")
    brief: str = Field(min_length=1, max_length=16000)
    evidence: str = Field(default="", max_length=32000)


class RunResponse(Contract):
    status: Literal["completed", "configuration_required", "adapter_not_implemented", "failed"]
    agent_slug: str
    output: str | None = None
    external_provider_called: bool = False
    message: str


class HealthResponse(Contract):
    status: Literal["ok"] = "ok"
    service: Literal["GOJO AI ADK"] = "GOJO AI ADK"
    departments: int
    agents: int
    ai_status: Literal["configuration_required", "configured_not_verified"]
    social_status: Literal["disconnected"] = "disconnected"
    publishing_enabled: Literal[False] = False


class PublishingCheckRequest(Contract):
    video_project_id: UUID
    social_account_id: UUID


class PublishingCheckResponse(Contract):
    eligible: bool
    executed: Literal[False] = False
    status: Literal["blocked", "adapter_not_implemented"]
    reason: str

class ApifyResearchRequest(Contract):
    task: Literal["web_research", "competitor_research", "product_research", "content_research"]
    query: str = Field(min_length=2, max_length=500)
    actor_input: dict = Field(default_factory=dict)


class ApifyResearchResponse(Contract):
    status: Literal["completed", "configuration_required", "failed"]
    task: str
    run_id: str | None = None
    items: tuple[dict, ...] = ()
    item_count: int = 0
    spend_limit_usd: str | None = None
    message: str
