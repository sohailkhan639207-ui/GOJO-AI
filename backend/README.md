# GOJO AI — Python ADK foundation

This is a **separate Python 3.11+ service**, not a replacement for the existing React/TypeScript dashboard, Android PWA or GOJO database. Lovable's website hosting does not run this Python process. No deployment, model call, OAuth connection or social posting is performed by adding these files. No ADHEERA services/data are used.

## Local setup

From `backend/`:

```sh
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env
uvicorn gojo_adk.main:app --host 127.0.0.1 --port 8090
```

In another terminal, `curl http://127.0.0.1:8090/health`. API contracts are available at `/docs` and `/openapi.json`. Run `python -m pytest tests -q` from `backend/`.

## Configuration and hosting

Use your separate Python host's secure environment/secret settings for credentials. Never paste secrets into chat, commit `.env`, put a private key in `VITE_*`, or send provider keys from the browser. For local development only, the ignored `.env` file is supported.

- `GOJO_AUTH_URL`, `GOJO_AUTH_PUBLIC_KEY`: the existing GOJO Cloud auth endpoint/public key, supplied by the deployment environment. The service validates every private request with the existing auth service and uses the **caller's** bearer token for owner-scoped database reads. No service-role/admin key is required, and no database schema or existing records are changed.
- `GOJO_ENABLE_LIVE_AI=false` by default. Setting a key alone does not enable calls.
- `GOJO_MODEL`: an explicit supported Gemini model identifier; no default paid model is selected.
- `GOOGLE_API_KEY`: official Gemini credential, stored only in your Python host's secure settings.
- `GOJO_ALLOWED_ORIGINS`: comma-separated exact website origins. Default allows local development only; add the GOJO website origin when deploying. Do not use `*`.
- `GOJO_REQUEST_TIMEOUT_SECONDS`: bounded 1–120 seconds, default 60.

Deploy to a Python-capable HTTPS host only after choosing hosting and authorizing any costs. This milestone **does not connect the website to that host**; existing frontend demo actions remain explicitly labeled. A later authenticated web-side bridge can call this service with the user's bearer token. Do not expose provider keys to the PWA. No new paid add-ons have been enabled.

## API and honest states

- `GET /health`: process/registry health, six departments and 30 agents. Does not contact external providers. `configured_not_verified` means settings exist, **not** that a live integration was verified.
- `GET /v1/registry`: exact static names, purposes, inputs/outputs and capability flags copied from the existing GOJO registry. GitHub Agent remains separate and is not added to the 30.
- `POST /v1/run`: existing GOJO bearer required. Body: `{"agent_slug":"script-writer","brief":"...","evidence":"..."}`. Disabled/missing settings return `configuration_required`, never fake text or success. Only supported supplied-evidence text drafting nodes can execute after explicit enablement; unsupported media, market, social and human workflow nodes return `adapter_not_implemented`.
- `POST /v1/publishing/check`: existing GOJO bearer required; accepts only `video_project_id` and `social_account_id` UUIDs, never client-provided approval booleans. Reads current owner-scoped approval/account records. Pending/rejected/changes-requested, missing decision timestamps, wrong content/owner, or disconnected accounts fail closed. Even an eligible result says `adapter_not_implemented` and `executed:false`.

## Supervisor graph and safety boundary

Uses Google ADK 2.16.0 `App`, `Runner`, `BaseAgent` and `LlmAgent`, with custom root and department supervisors. No SequentialAgent/ParallelAgent. Dispatch is deterministic: root -> requested department -> allowlisted agent. Six departments and five definitions per department are preserved. Only the supported text subset is instantiated as runnable LLM nodes; the remaining registry entries are explicitly unimplemented external/human capabilities.

Models have **no tools** and cannot choose external actions, approve content, schedule jobs or publish. Text is a draft, not verified research, generated video or platform metrics. The service never auto-advances the whole production pipeline. Human decisions remain in the existing GOJO approval UI/audit trail. There is no platform publishing endpoint or adapter in this service. The existing database publishing gate remains unchanged.

Sessions are transient and isolated per authenticated request; concurrency is capped at two per process and requests time out. Durable ADK session/run history, deployment-wide quotas/rate limiting, a frontend connection, live provider verification and official media/social/OAuth/analytics adapters remain later work. Do not treat this foundation as a deployed production orchestration system. Before enabling live calls, configure provider quotas/cost limits and service-side deployment limits.
## Foundation checks

The initial backend regression suite lives in `tests/test_foundation.py`. It verifies the six-department/30-agent registry, truthful health flags, unauthenticated access rejection for private endpoints, and the explicit live-AI opt-in guard. Run it with `python -m pytest tests -q` from this directory. These checks do not make a provider call and do not verify a live Gemini key or deployment.
