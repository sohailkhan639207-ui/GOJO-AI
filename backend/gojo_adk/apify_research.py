from __future__ import annotations

import json
from decimal import Decimal
from typing import Any

from apify_client import ApifyClientAsync

from .config import Settings

TASK_ACTOR_FIELDS = {
    "web_research": "apify_web_research_actor",
    "competitor_research": "apify_competitor_actor",
    "product_research": "apify_product_actor",
    "content_research": "apify_content_actor",
}

SENSITIVE_INPUT_KEYS = {
    "token", "api_key", "apikey", "password", "cookie", "cookies",
    "authorization", "auth", "secret", "session",
}


def _reject_secret_fields(value: Any) -> None:
    if isinstance(value, dict):
        for key, child in value.items():
            if str(key).strip().lower().replace("-", "_") in SENSITIVE_INPUT_KEYS:
                raise ValueError("Credentials and session data are not accepted in Actor input")
            _reject_secret_fields(child)
    elif isinstance(value, list):
        for child in value:
            _reject_secret_fields(child)


def actor_for_task(settings: Settings, task: str) -> str:
    field = TASK_ACTOR_FIELDS.get(task)
    if field is None:
        raise ValueError("Unsupported research task")
    return str(getattr(settings, field)).strip()


async def run_apify_research(
    settings: Settings,
    task: str,
    query: str,
    actor_input: dict[str, Any],
) -> dict[str, Any]:
    """Run only a server-configured Actor with strict per-run spend and output limits."""
    if not settings.apify_enabled or not settings.apify_token.get_secret_value():
        raise RuntimeError("Apify is not enabled or configured")
    actor_id = actor_for_task(settings, task)
    if not actor_id:
        raise RuntimeError("The selected Apify Actor is not configured")

    payload = {"searchQuery": query, **actor_input}
    _reject_secret_fields(payload)
    if len(json.dumps(payload, ensure_ascii=True)) > 8_000:
        raise ValueError("Actor input exceeds the 8 KB limit")

    client = ApifyClientAsync(settings.apify_token.get_secret_value(), max_retries=1)
    try:
        run = await client.actor(actor_id).call(
            run_input=payload,
            max_items=settings.apify_max_items,
            max_total_charge_usd=Decimal(str(settings.apify_max_total_charge_usd)),
            run_timeout=__import__("datetime").timedelta(seconds=settings.apify_run_timeout_seconds),
            wait_duration=__import__("datetime").timedelta(seconds=settings.apify_run_timeout_seconds),
            restart_on_error=False,
            logger=None,
        )
        if run is None:
            raise RuntimeError("Apify Actor did not return a completed run")
        page = await client.dataset(run.default_dataset_id).list_items(limit=settings.apify_max_items)
        items = page.items if hasattr(page, "items") else []
        return {
            "run_id": run.id,
            "actor_id": actor_id,
            "status": getattr(run, "status", "UNKNOWN"),
            "items": items,
            "item_count": len(items),
            "spend_limit_usd": str(settings.apify_max_total_charge_usd),
        }
    finally:
        await client.close()
