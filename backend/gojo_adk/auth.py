from uuid import UUID
import httpx
from fastapi import Depends, HTTPException, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, SecretStr
from .config import Settings

bearer = HTTPBearer(auto_error=False)


class AuthenticatedUser(BaseModel):
    id: UUID
    token: SecretStr


def get_settings(request: Request) -> Settings:
    return request.app.state.settings


async def require_user(credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
                       settings: Settings = Depends(get_settings)) -> AuthenticatedUser:
    if credentials is None:
        raise HTTPException(401, "Sign in to GOJO AI first")
    if not settings.auth_url or not settings.auth_public_key.get_secret_value():
        raise HTTPException(503, "Existing GOJO account verification is not configured")
    try:
        async with httpx.AsyncClient(timeout=10, follow_redirects=False) as client:
            response = await client.get(settings.auth_url.rstrip("/") + "/auth/v1/user", headers={
                "apikey": settings.auth_public_key.get_secret_value(),
                "Authorization": "Bearer " + credentials.credentials,
            })
        if response.status_code in (401, 403):
            raise HTTPException(401, "Your session is invalid or expired")
        if response.status_code != 200:
            raise HTTPException(503, "Account verification is unavailable")
        return AuthenticatedUser(id=UUID(response.json()["id"]), token=SecretStr(credentials.credentials))
    except (httpx.HTTPError, KeyError, ValueError):
        raise HTTPException(503, "Account verification is unavailable") from None


async def read_owner_record(settings: Settings, user: AuthenticatedUser, table: str,
                            fields: str, filters: dict[str, str]) -> dict | None:
    # Validated caller bearer, not an admin credential; existing database RLS applies.
    try:
        async with httpx.AsyncClient(timeout=10, follow_redirects=False) as client:
            response = await client.get(settings.auth_url.rstrip("/") + f"/rest/v1/{table}",
                headers={"apikey": settings.auth_public_key.get_secret_value(),
                         "Authorization": "Bearer " + user.token.get_secret_value()},
                params={"select": fields, "user_id": f"eq.{user.id}", "limit": "1", **filters})
        if response.status_code != 200:
            raise HTTPException(503, "Approval verification is unavailable")
        rows = response.json()
        return rows[0] if rows else None
    except (httpx.HTTPError, ValueError):
        raise HTTPException(503, "Approval verification is unavailable") from None