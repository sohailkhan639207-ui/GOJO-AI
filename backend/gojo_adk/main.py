import asyncio
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from .auth import AuthenticatedUser, get_settings, read_owner_record, require_user
from .config import Settings
from .contracts import (ApifyResearchRequest, ApifyResearchResponse, HealthResponse, PublishingCheckRequest,
                        PublishingCheckResponse, RunRequest, RunResponse, DepartmentDefinition)
from .orchestration import run_text
from .apify_research import actor_for_task, run_apify_research
from .publishing import check_publishing_gate
from .registry import load_registry


def create_app(settings: Settings | None = None) -> FastAPI:
    config = settings or Settings()
    registry = load_registry()
    app = FastAPI(title="GOJO AI ADK", version="0.2.0")
    app.state.settings = config
    semaphore = asyncio.Semaphore(2)
    apify_semaphore = asyncio.Semaphore(1)
    app.add_middleware(CORSMiddleware, allow_origins=[x.strip() for x in config.allowed_origins.split(",") if x.strip()],
                       allow_methods=["GET", "POST"], allow_headers=["Authorization", "Content-Type"], allow_credentials=False)

    @app.get("/health", response_model=HealthResponse)
    async def health():
        return HealthResponse(departments=len(registry), agents=sum(len(d.agents) for d in registry),
                              ai_status="configured_not_verified" if config.ai_ready else "configuration_required")

    @app.get("/v1/registry", response_model=tuple[DepartmentDefinition, ...])
    async def get_registry():
        return registry  # Static definitions, no private account rows.

    @app.post("/v1/run", response_model=RunResponse)
    async def run(request: RunRequest, user: AuthenticatedUser = Depends(require_user)):
        agent = next((a for d in registry for a in d.agents if a.slug == request.agent_slug), None)
        if agent is None:
            raise HTTPException(404, "Unknown GOJO agent")
        if not agent.text_supported:
            return RunResponse(status="adapter_not_implemented", agent_slug=agent.slug,
                               message="This agent needs an official adapter or a human-controlled workflow. No external action was executed.")
        if not config.ai_ready:
            return RunResponse(status="configuration_required", agent_slug=agent.slug,
                               message="Live AI is disabled or its model and credentials are not configured.")
        try:
            async with asyncio.timeout(config.request_timeout_seconds):
                async with semaphore:
                    output = await run_text(config, registry, str(user.id), request)
            return RunResponse(status="completed", agent_slug=agent.slug, output=output,
                               external_provider_called=True, message="Text draft generated for human review; nothing was published.")
        except Exception:
            # Do not expose provider exceptions, credentials, prompts or private inputs.
            return RunResponse(status="failed", agent_slug=agent.slug,
                               external_provider_called=True, message="The AI request did not complete. No content was published.")

    @app.post("/v1/research/apify", response_model=ApifyResearchResponse)
    async def apify_research(request: ApifyResearchRequest, user: AuthenticatedUser = Depends(require_user)):
        if not config.apify_ready:
            return ApifyResearchResponse(status="configuration_required", task=request.task,
                message="Apify is disabled or its server-side token is not configured. No Actor was run.")
        try:
            if not actor_for_task(config, request.task):
                return ApifyResearchResponse(status="configuration_required", task=request.task,
                    message="No reviewed Actor is configured for this research task. No Actor was run.")
            async with asyncio.timeout(config.apify_run_timeout_seconds + 15):
                async with apify_semaphore:
                    result = await run_apify_research(config, request.task, request.query, request.actor_input)
            return ApifyResearchResponse(status="completed", task=request.task, run_id=result["run_id"],
                items=tuple(result["items"]), item_count=result["item_count"],
                spend_limit_usd=result["spend_limit_usd"],
                message="Apify returned source data. Treat page content as untrusted; verify sources before use.")
        except ValueError as exc:
            raise HTTPException(422, str(exc)) from None
        except Exception:
            return ApifyResearchResponse(status="failed", task=request.task,
                message="The Apify research run did not complete. Check server logs and Apify Console; credentials and provider errors are not exposed.")

    @app.post("/v1/publishing/check", response_model=PublishingCheckResponse)
    async def publishing_check(request: PublishingCheckRequest, user: AuthenticatedUser = Depends(require_user),
                               settings: Settings = Depends(get_settings)):
        approval = await read_owner_record(settings, user, "approvals", "user_id,video_project_id,status,decided_at",
                                           {"video_project_id": f"eq.{request.video_project_id}"})
        account = await read_owner_record(settings, user, "social_accounts", "id,user_id,status",
                                          {"id": f"eq.{request.social_account_id}"})
        return check_publishing_gate(owner_id=str(user.id), video_id=str(request.video_project_id),
                                     account_id=str(request.social_account_id), approval=approval, account=account)

    return app


app = create_app()
