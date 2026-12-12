import asyncio
from pathlib import Path
from uuid import UUID
import pytest
from fastapi.testclient import TestClient
from google.adk.agents import BaseAgent
from google.adk.events import Event
from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.adk.apps import App
from google.genai import types
from pydantic import SecretStr
from gojo_adk.auth import AuthenticatedUser, require_user
from gojo_adk.config import Settings
from gojo_adk.main import create_app
from gojo_adk.registry import load_registry
from gojo_adk.orchestration import GojoSupervisor, DepartmentSupervisor, build_adk_app
from gojo_adk.publishing import check_publishing_gate

OWNER = "00000000-0000-4000-8000-000000000001"
VIDEO = "00000000-0000-4000-8000-000000000002"
ACCOUNT = "00000000-0000-4000-8000-000000000003"


def client_with_user():
    app = create_app(Settings(_env_file=None))
    app.dependency_overrides[require_user] = lambda: AuthenticatedUser(id=UUID(OWNER), token=SecretStr("test-only"))
    return TestClient(app)


def test_health_is_honest_and_does_not_call_providers():
    response = TestClient(create_app(Settings(_env_file=None))).get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "GOJO AI ADK", "departments": 6, "agents": 30,
                               "ai_status": "configuration_required", "social_status": "disconnected", "publishing_enabled": False}


def test_exact_registry_matches_existing_database_definitions():
    registry = load_registry()
    assert [d.name for d in registry] == ["Researcher", "Competitor Researcher", "Script Writer & Hooks", "Video Generator", "Video Editor", "Approval Taker"]
    assert len(registry) == 6
    assert all(len(d.agents) == 5 for d in registry)
    agents = [a for d in registry for a in d.agents]
    assert len(agents) == 30
    assert len({a.slug for a in agents}) == 30
    seed = (Path(__file__).parents[2] / "drizzle/migrations/0001_seed_agents_and_enforce_ownership.sql").read_text()
    for agent in agents:
        assert f"'{agent.department_slug}','{agent.name}','{agent.slug}'" in seed
        assert agent.inputs and agent.outputs and agent.purpose


def test_private_endpoints_require_session():
    client = TestClient(create_app(Settings(_env_file=None)))
    assert client.post("/v1/run", json={"agent_slug": "script-writer", "brief": "Topic"}).status_code == 401
    assert client.post("/v1/publishing/check", json={"video_project_id": VIDEO, "social_account_id": ACCOUNT}).status_code == 401


def test_missing_config_does_not_fabricate_output():
    response = client_with_user().post("/v1/run", json={"agent_slug": "script-writer", "brief": "Topic"})
    assert response.status_code == 200
    assert response.json()["status"] == "configuration_required"
    assert response.json()["output"] is None
    assert response.json()["external_provider_called"] is False


def test_unsupported_social_node_never_publishes():
    response = client_with_user().post("/v1/run", json={"agent_slug": "auto-uploader", "brief": "Publish"})
    assert response.json()["status"] == "adapter_not_implemented"
    assert response.json()["external_provider_called"] is False


def test_client_cannot_supply_approval():
    response = client_with_user().post("/v1/publishing/check", json={"video_project_id": VIDEO, "social_account_id": ACCOUNT, "approved": True})
    assert response.status_code == 422


def gate(approval=None, account=None):
    return check_publishing_gate(owner_id=OWNER, video_id=VIDEO, account_id=ACCOUNT, approval=approval, account=account)


def approved(**changes):
    return {"user_id": OWNER, "video_project_id": VIDEO, "status": "approved", "decided_at": "2026-12-06T00:00:00Z", **changes}


def connected(**changes):
    return {"id": ACCOUNT, "user_id": OWNER, "status": "connected", **changes}


@pytest.mark.parametrize("status", ["pending", "rejected", "changes_requested"])
def test_unapproved_content_blocked(status):
    assert gate(approved(status=status), connected()).eligible is False


def test_wrong_content_approval_blocked():
    assert gate(approved(video_project_id=ACCOUNT), connected()).eligible is False


def test_other_owner_approval_blocked():
    assert gate(approved(user_id=ACCOUNT), connected()).eligible is False


def test_missing_recorded_decision_blocked():
    assert gate(approved(decided_at=None), connected()).eligible is False


def test_disconnected_account_blocked():
    assert gate(approved(), connected(status="disconnected")).eligible is False


def test_other_owner_account_blocked():
    assert gate(approved(), connected(user_id=ACCOUNT)).eligible is False


def test_wrong_target_account_blocked():
    assert gate(approved(), connected(id=VIDEO)).eligible is False


def test_even_eligible_content_does_not_execute_publishing():
    result = gate(approved(), connected())
    assert result.eligible is True
    assert result.executed is False
    assert result.status == "adapter_not_implemented"


def test_key_alone_cannot_enable_model_calls():
    settings = Settings(_env_file=None, GOOGLE_API_KEY="test-only", GOJO_MODEL="test-model")
    assert settings.ai_ready is False
    with pytest.raises(ValueError):
        build_adk_app(settings, load_registry())


def test_real_adk_app_builds_without_network_or_publishing_tools():
    settings = Settings(_env_file=None, GOOGLE_API_KEY="test-only", GOJO_MODEL="test-model", GOJO_ENABLE_LIVE_AI=True)
    app = build_adk_app(settings, load_registry())
    assert app.root_agent is not None
    assert len(app.root_agent.sub_agents) == 6
    nodes = [a for department in app.root_agent.sub_agents for a in department.sub_agents]
    assert len(nodes) == 11
    assert all(not a.tools for a in nodes)
    assert all(a.name != "auto_uploader" for a in nodes)
    assert all(a.model.client_kwargs == {"api_key": "test-only"} for a in nodes)


class ProbeAgent(BaseAgent):
    async def _run_async_impl(self, ctx):
        yield Event(author=self.name, content=types.Content(parts=[types.Part(text="dispatch-test-only")]))


def test_adk_supervisor_dispatches_only_selected_department_and_agent():
    async def exercise():
        root = GojoSupervisor(name="supervisor", sub_agents=[
            DepartmentSupervisor(name="researcher", sub_agents=[ProbeAgent(name="topic_ranker")]),
            DepartmentSupervisor(name="script_hooks", sub_agents=[ProbeAgent(name="script_writer")]),
        ])
        sessions = InMemorySessionService()
        runner = Runner(app=App(name="gojo_ai", root_agent=root), session_service=sessions)
        session = await sessions.create_session(app_name="gojo_ai", user_id=OWNER, state={"requested_department": "script_hooks", "requested_agent": "script_writer"})
        authors = [e.author async for e in runner.run_async(user_id=OWNER, session_id=session.id, new_message=types.Content(role="user", parts=[types.Part(text="test")]))]
        await runner.close()
        assert authors == ["script_writer"]
    asyncio.run(exercise())

from gojo_adk.skills import load_skill_catalog, load_skill_references


def test_curated_skills_are_youtube_instagram_only_and_files_are_allowlisted():
    catalog = load_skill_catalog()
    assert len(catalog) == 20
    assert {item["platform"] for item in catalog} == {"youtube", "instagram"}
    ids = {item["id"] for item in catalog}
    assert "yt-audit" in ids and "yt-retention" in ids and "ig-audit" in ids and "ig-profile" in ids
    assert not ({"yt-comment", "ig-comment", "ig-dm", "ig-reply", "directing-stickman-videos"} & ids)
    assert all(item["execution"] == "prompt_reference_only" for item in catalog)


def test_skill_loader_maps_platform_guidance_to_existing_agents_without_running_scripts():
    script_guidance = load_skill_references("script-writer")
    assert "yt-script" in script_guidance
    assert "ig-reel" in script_guidance
    assert "ig-caption" in script_guidance
    assert "hookscore.py" in script_guidance  # retained as reference text, never executed
    research_guidance = load_skill_references("topic-ranker")
    assert "yt-viral" in research_guidance
    assert "ig-viral" in research_guidance
    assert "ig-dm" not in research_guidance


def test_adk_agent_receives_curated_skill_guidance_and_keeps_tools_disabled():
    settings = Settings(_env_file=None, GOOGLE_API_KEY="test-only", GOJO_MODEL="test-model", GOJO_ENABLE_LIVE_AI=True)
    app = build_adk_app(settings, load_registry())
    nodes = [a for department in app.root_agent.sub_agents for a in department.sub_agents]
    script = next(a for a in nodes if a.name == "script_writer")
    assert "yt-script" in script.instruction
    assert "ig-reel" in script.instruction
    assert "MANDATORY EXECUTION BOUNDARY" in script.instruction
    assert not script.tools
