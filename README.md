# GOJO AI — Social Content Command Center

GOJO AI is a separate social-media/content automation platform. It is not connected to ADHEERA AI.

## What is in this repository

- React + TypeScript + TanStack Start dashboard with black/gold responsive UI.
- Installable PWA for Android and web.
- Six departments with exactly 30 registered agents.
- Research, competitor review, script creation, Video Studio, editing, approvals, scheduling state, analytics and GitHub Agent areas.
- Supabase authentication/database integration and existing migration history.
- Separate Python 3.11+ Google Agent Development Kit (ADK) backend under `backend/`.
- Cloud Run container, container health-check workflow, and manual OIDC-based deployment workflow.
- Existing `video-studio/` MP4 rendering scaffold using Pixabay footage, Piper speech and FFmpeg.

## Current capability boundary

- No fabricated provider connections or fake generation/publishing results.
- The ADK backend supports a limited evidence-grounded text-drafting subset. The other agent entries are registered but live research/media/social adapters are not yet implemented.
- Gemini remains disabled until an adult project owner has configured the server-side secret and explicitly enables it.
- Social accounts remain disconnected. No active public-posting adapter is included.
- Human approval is mandatory before any future publishing integration; the publishing check fails closed and never uploads.
- API keys belong only in secure server-side secret settings. Never commit `.env` files or put private keys into browser code.
- The website and Python ADK service are separate deployables. The website already contains an authenticated server-side bridge; it needs `GOJO_ADK_SERVICE_URL` set to the deployed backend URL.

## Run the dashboard

Requirements: Node.js 20+ (or compatible current LTS) and Bun.

```sh
bun install
bun run dev
```

Build and test:

```sh
bun run build
bun run lint
bun run test
```

The frontend needs the existing GOJO Supabase/Lovable Cloud project configuration. Use its secure deployment environment for auth/database settings; do not commit secret values.

## Run the Google ADK service

See [backend/README.md](backend/README.md).

```sh
cd backend
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env
uvicorn gojo_adk.main:app --host 127.0.0.1 --port 8090
```

Then open `http://127.0.0.1:8090/health` and `http://127.0.0.1:8090/docs`.

Build the production container from the repository root with `docker build -t gojo-adk ./backend`.

## Current audit and owner requirements

See [docs/AUDIT_AND_NEXT_STEPS.md](docs/AUDIT_AND_NEXT_STEPS.md) for the source-grounded status of each module, the defects fixed in the current branch, and the rollout checklist based on the owner's requirements.

## Cloud Run deployment and website wiring

See [docs/CLOUD_RUN_DEPLOYMENT.md](docs/CLOUD_RUN_DEPLOYMENT.md). The manual GitHub Actions workflow is named **Deploy GOJO ADK to Cloud Run** and is available after its PR is merged to `main`. It uses GitHub OIDC / Workload Identity Federation, requires no downloadable service-account key, and defaults to minimum instances 0, maximum 2, and Gemini disabled.

After deployment, set `GOJO_ADK_SERVICE_URL` in the existing website host's server-side environment and rebuild/redeploy the website if required. The website forwards the signed-in user's bearer token to the ADK service; the backend independently verifies it.

## Video Studio

The current `video-studio/` command-line renderer uses a real Pixabay stock clip, Piper local narration and FFmpeg MP4 rendering. It is **not** text-to-video or image-to-video generation. Those provider adapters still need a real compatible service and credentials. Read [video-studio/README.md](video-studio/README.md) for setup and licensing notes.
