from collections.abc import Mapping
from typing import Any
from .contracts import PublishingCheckResponse


def check_publishing_gate(*, owner_id: str, video_id: str, account_id: str,
                          approval: Mapping[str, Any] | None,
                          account: Mapping[str, Any] | None) -> PublishingCheckResponse:
    """Inputs come exclusively from authenticated, owner-scoped database reads."""
    if not approval or approval.get("user_id") != owner_id or approval.get("video_project_id") != video_id or approval.get("status") != "approved" or not approval.get("decided_at"):
        return PublishingCheckResponse(eligible=False, status="blocked", reason="Recorded human approval for this exact content is required.")
    if not account or account.get("id") != account_id or account.get("user_id") != owner_id or account.get("status") != "connected":
        return PublishingCheckResponse(eligible=False, status="blocked", reason="The target official social account must be connected and belong to you.")
    return PublishingCheckResponse(eligible=True, status="adapter_not_implemented", reason="Approval and account checks passed. No platform adapter exists; nothing was published.")