# GOJO AI — Python ADK service

This is a separate Python 3.11+ Google ADK service used by the existing React/TypeScript dashboard and Android PWA. It is not a replacement for the website or GOJO database. The service uses the current GOJO Supabase bearer token for private endpoints and does not require a Supabase service-role key.

## Local setup

From `backend/`:

```sh
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env
uvicorn gojo_adk.main:app --host 127.0.0.1 --port 8090
```

In another terminal, check `http://127.0.0.1:8090/health`. API contracts are at `/docs` and `/openapi.json`. Run `python -m pytest tests -q` from this directory.

## Container

Build and run locally from the repository root:

```sh
docker build -t gojo-adk ./backend
docker run --rm -p 8080:8080 gojo-adk
```

The container listens on Cloud Run's `PORT` (8080 by default), runs as a non-root user, and excludes local environment files and tests from the build context. The `backend-container.yml` workflow builds the image and checks `/health`.

## Cloud Run and website connection

See [Cloud Run deployment and API connection](../docs/CLOUD_RUN_DEPLOYMENT.md). A manual GitHub Actions workflow is provided at **Actions → Deploy GOJO ADK to Cloud Run** after the changes are merged to `main`.

The website already has a server-side authenticated bridge in `src/lib/workspace.functions.ts`. Set `GOJO_ADK_SERVICE_URL` in the website host's server-side environment to the deployed Cloud Run base URL. Do not put it in a browser-exposed `VITE_*` setting. The bridge forwards the signed-in user's bearer token; the ADK service validates it independently.

## Server configuration

Use secure deployment environment/secret settings. Never paste secrets into chat, commit `.env`, put provider keys into browser code, or use a Supabase service-role key for this service.

- `GOJO_AUTH_URL`: existing GOJO Supabase project URL.
- `GOJO_AUTH_PUBLIC_KEY`: existing Supabase publishable/anon key, injected from Secret Manager.
- `GOJO_ENABLE_LIVE_AI=false`: master opt-in switch; keep false until an adult account owner reviews provider pricing and configuration.
- `GOJO_MODEL`: the selected Gemini model ID (primary provider).
- `GOOGLE_API_KEY`: Gemini key, injected from Secret Manager only.
- `GOJO_ENABLE_OPENROUTER_FALLBACK=false`: separate opt-in; when true, a failed Gemini request may be retried through OpenRouter.
- `GOJO_OPENROUTER_MODEL`: exact OpenRouter model slug, injected as a non-secret setting.
- `OPENROUTER_API_KEY`: OpenRouter key, injected from Secret Manager only.
- `GOJO_ALLOWED_ORIGINS`: exact website origin(s), comma-separated; do not use `*`.
- `GOJO_REQUEST_TIMEOUT_SECONDS`: bounded 1–120 seconds, default 60.

The deploy workflow uses minimum instances = 0 and a maximum of 2 to avoid keeping idle instances warm by default. That is request-available autoscaling, not an always-warm 24-hour process. A non-zero minimum can incur ongoing cost and should only be selected by an adult account holder after reviewing billing.

## API and truthful capability states

- `GET /health`: process and registry health for six departments and 30 agents. It does not contact external providers.
- `GET /v1/registry`: static registry definitions and capability flags.
- `POST /v1/run`: requires a valid GOJO bearer token. Only agents marked `text_supported` can create supplied-evidence text drafts after explicit Gemini enablement. Gemini is tried first; OpenRouter is attempted only if its separate fallback flag, model, and secret are all configured. Disabled or missing configuration returns `configuration_required`; unsupported agents return `adapter_not_implemented`.
- `POST /v1/publishing/check`: requires a valid GOJO bearer token and reads current owner-scoped approval/account records. It never accepts client-supplied approval booleans and never publishes.

The ADK graph dispatches deterministically from the root supervisor to a department and selected allowlisted text agent. Model nodes have no external tools and cannot approve, schedule, or publish. Sessions are transient and isolated per request; concurrency is limited per process.

## Not implemented yet

Live research search, media/video/avatar generation, speech, official YouTube/Instagram OAuth and publishing adapters, live analytics, durable ADK run history, deployment-wide rate limits, alerting, and end-to-end production verification are not implemented by this service. Provider fallback is code-wired but still requires adult-owner credentials and a real, authenticated acceptance test before it can be called verified. Do not label them live or simulated-success features. Human review remains mandatory and the publishing gate fails closed.


## Curated external skill pack

GOJO loads reviewed, locally authored Markdown guidance for supported text agents from `gojo_adk/skills/`. The pack maps ideas from these upstream projects to GOJO's existing six-department, 30-agent registry:

- [OpenMontage](https://github.com/calesthio/OpenMontage) — staged video planning and review.
- [Prime Agent](https://github.com/PrimeIntellect-ai/prime-agent) — bounded long-task planning and verification.
- [Scientific Agent Skills](https://github.com/K-Dense-AI/scientific-agent-skills) — evidence quality and reproducibility.
- [Agency Agents](https://github.com/msitarzewski/agency-agents) — specialist scope, deliverables, and handoffs.
- [Claude-Mem](https://github.com/thedotmack/claude-mem) — session-note structure only; GOJO sessions remain transient.
- [YouTube Automation Agent](https://github.com/darkzOGx/youtube-automation-agent) — review-first video package planning.
- [Trail-Code](https://github.com/trailhq/Trail-Code) — codebase context and decision notes.
- [Codebase Memory MCP](https://github.com/DeusData/codebase-memory-mcp) — architecture/dependency mapping checklist.

These are **skill instructions, not eight installed runtime engines**. The GOJO ADK service loads the matching Markdown guidance into relevant text-agent instructions. It does not clone or execute upstream repositories, start MCP servers, run Prime Agent, enable durable memory, render video, connect social accounts, or publish content. External tools and side effects remain disabled; human review is required. The local guides are independently written summaries/checklists, with upstream project links and license notes in `skills/manifest.json`. Review each upstream license before redistributing or commercializing any upstream code or content.
