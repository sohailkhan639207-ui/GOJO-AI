from decimal import Decimal
import pytest
from fastapi.testclient import TestClient
from pydantic import SecretStr
from uuid import UUID

from gojo_adk.auth import AuthenticatedUser, require_user
from gojo_adk.config import Settings
from gojo_adk.main import create_app
from gojo_adk.apify_research import _reject_secret_fields, actor_for_task


OWNER = "00000000-0000-4000-8000-000000000001"


def make_client(settings):
    app = create_app(settings)
    app.dependency_overrides[require_user] = lambda: AuthenticatedUser(id=UUID(OWNER), token=SecretStr("test-only"))
    return TestClient(app)


def test_apify_disabled_by_default_and_health_does_not_claim_connected():
    settings = Settings(_env_file=None)
    assert settings.apify_ready is False
    assert settings.apify_enabled is False


def test_apify_requires_both_explicit_enablement_and_secret():
    assert Settings(_env_file=None, APIFY_TOKEN="test").apify_ready is False
    assert Settings(_env_file=None, APIFY_ENABLED=True).apify_ready is False
    assert Settings(_env_file=None, APIFY_ENABLED=True, APIFY_TOKEN="test").apify_ready is True


def test_actor_is_server_allowlisted_not_user_selected():
    settings = Settings(_env_file=None, APIFY_ENABLED=True, APIFY_TOKEN="test",
                        APIFY_WEB_RESEARCH_ACTOR="owner/reviewed-web-actor")
    assert actor_for_task(settings, "web_research") == "owner/reviewed-web-actor"
    with pytest.raises(ValueError):
        actor_for_task(settings, "arbitrary_actor")


def test_actor_input_rejects_credentials_recursively():
    with pytest.raises(ValueError):
        _reject_secret_fields({"nested": [{"cookies": "session"}]})
    _reject_secret_fields({"searchQuery": "public topic", "maxItems": 10})


def test_research_endpoint_requires_authentication():
    response = TestClient(create_app(Settings(_env_file=None))).post(
        "/v1/research/apify", json={"task": "web_research", "query": "public topic"})
    assert response.status_code == 401


def test_research_endpoint_reports_configuration_required_without_running_actor():
    response = make_client(Settings(_env_file=None)).post(
        "/v1/research/apify", json={"task": "web_research", "query": "public topic"})
    assert response.status_code == 200
    assert response.json()["status"] == "configuration_required"
    assert response.json()["item_count"] == 0
    assert "No Actor was run" in response.json()["message"]


def test_per_run_spend_and_output_limits_are_bounded():
    settings = Settings(_env_file=None, APIFY_ENABLED=True, APIFY_TOKEN="test",
                        APIFY_MAX_TOTAL_CHARGE_USD="0.10", APIFY_MAX_ITEMS=25)
    assert settings.apify_max_total_charge_usd == Decimal("0.10")
    assert settings.apify_max_items == 25
    with pytest.raises(Exception):
        Settings(_env_file=None, APIFY_MAX_TOTAL_CHARGE_USD="2.00")
    with pytest.raises(Exception):
        Settings(_env_file=None, APIFY_MAX_ITEMS=100)


def test_client_cannot_supply_actor_id_or_extra_fields():
    response = make_client(Settings(_env_file=None)).post(
        "/v1/research/apify",
        json={"task": "web_research", "query": "public topic", "actor_id": "attacker/actor"})
    assert response.status_code == 422


def test_actor_execution_passes_server_caps_and_returns_dataset_items(monkeypatch):
    from types import SimpleNamespace
    from gojo_adk.apify_research import run_apify_research

    captured = {}

    class FakeDataset:
        async def list_items(self, limit):
            captured["limit"] = limit
            return SimpleNamespace(items=[{"title": "Public source", "url": "https://example.com"}])

    class FakeActor:
        async def call(self, **kwargs):
            captured.update(kwargs)
            return SimpleNamespace(id="run-123", default_dataset_id="dataset-123", status="SUCCEEDED")

    class FakeHttpClient:
        async def aclose(self):
            captured["closed"] = True

    class FakeClient:
        def __init__(self, token, **kwargs):
            captured["token"] = token
            self.http_client = FakeHttpClient()
        def actor(self, actor_id):
            captured["actor_id"] = actor_id
            return FakeActor()
        def dataset(self, dataset_id):
            captured["dataset_id"] = dataset_id
            return FakeDataset()

    monkeypatch.setattr("gojo_adk.apify_research.ApifyClientAsync", FakeClient)
    settings = Settings(_env_file=None, APIFY_ENABLED=True, APIFY_TOKEN="server-secret",
        APIFY_WEB_RESEARCH_ACTOR="reviewed/web-actor",
        APIFY_MAX_TOTAL_CHARGE_USD="0.05", APIFY_MAX_ITEMS=12,
        APIFY_RUN_TIMEOUT_SECONDS=30)

    import asyncio
    result = asyncio.run(run_apify_research(settings, "web_research", "public topic", {"maxPages": 1}))

    assert result["run_id"] == "run-123"
    assert result["items"][0]["title"] == "Public source"
    assert captured["actor_id"] == "reviewed/web-actor"
    assert captured["max_total_charge_usd"] == Decimal("0.05")
    assert captured["max_items"] == 12
    assert captured["limit"] == 12
    assert captured["closed"] is True
    assert "server-secret" not in str(result)
