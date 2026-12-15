from fastapi.testclient import TestClient

from gojo_adk.config import Settings
from gojo_adk.main import create_app
from gojo_adk.orchestration import build_adk_app
from gojo_adk.registry import load_registry


def make_client() -> TestClient:
    # Ignore any developer machine .env file so tests stay deterministic.
    settings = Settings(_env_file=None)
    return TestClient(create_app(settings))


def test_health_reports_real_registry_and_disabled_ai() -> None:
    response = make_client().get("/health")

    assert response.status_code == 200
    body = response.json()
    assert body["service"] == "GOJO AI ADK"
    assert body["departments"] == 6
    assert body["agents"] == 30
    assert body["ai_status"] == "configuration_required"
    assert body["publishing_enabled"] is False
    assert body["social_status"] == "disconnected"


def test_registry_contains_six_departments_and_thirty_unique_agents() -> None:
    registry = load_registry()
    agents = [agent for department in registry for agent in department.agents]

    assert len(registry) == 6
    assert len(agents) == 30
    assert len({agent.slug for agent in agents}) == 30
    assert all(len(department.agents) == 5 for department in registry)


def test_private_run_endpoint_requires_existing_gojo_login() -> None:
    response = make_client().post(
        "/v1/run",
        json={"agent_slug": "script-writer", "brief": "Draft a short video script"},
    )

    assert response.status_code == 401
    assert "Sign in" in response.json()["detail"]


def test_publishing_check_requires_existing_gojo_login() -> None:
    response = make_client().post(
        "/v1/publishing/check",
        json={
            "video_project_id": "00000000-0000-0000-0000-000000000001",
            "social_account_id": "00000000-0000-0000-0000-000000000002",
        },
    )

    assert response.status_code == 401


def test_adk_graph_cannot_be_built_until_live_ai_is_explicitly_enabled() -> None:
    settings = Settings(_env_file=None, enable_live_ai=False, model="", google_api_key="")
    try:
        build_adk_app(settings, load_registry())
    except ValueError as exc:
        assert "explicitly enabled" in str(exc)
    else:
        raise AssertionError("ADK graph must remain disabled without explicit configuration")
