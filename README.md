# GOJO AI — Social Content Command Center

GOJO AI is a separate social-media/content automation platform. It is not connected to ADHEERA AI.

## What is in this repository

- React + TypeScript + TanStack Start dashboard with black/gold responsive UI.
- Installable PWA configuration for Android and web.
- Six departments with exactly 30 registered agents.
- Research, competitor review, script creation, Video Studio, editing, approvals, scheduling state, analytics and GitHub Agent areas.
- Supabase authentication/database integration and existing migration history.
- Separate Python 3.11+ Google Agent Development Kit (ADK) service under `backend/`.
- Existing `video-studio/` real MP4 rendering scaffold using Pixabay footage, Piper speech and FFmpeg.

## Important operating rules

- No simulated provider connections or fabricated generation/publishing results.
- AI text generation is disabled until the owner configures a Google API key and explicitly enables it on the Python host.
- The ADK service currently supports a limited evidence-grounded text-drafting subset. The other agent entries are registered but their live research/media/social adapters are not implemented.
- Social accounts stay disconnected. There is no active public-posting adapter in this repository.
- Human approval is mandatory before any future publishing integration. The ADK publishing check fails closed and never publishes.
- API keys and OAuth credentials belong only in secure server environment settings. Never commit `.env` files or paste secrets into chat.
- The Python ADK service must be deployed separately on a Python-capable host; the frontend host does not run it automatically.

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

For a real Gemini text-drafting call, set `GOJO_AUTH_URL`, `GOJO_AUTH_PUBLIC_KEY`, `GOJO_MODEL`, and `GOOGLE_API_KEY` in the Python host's secret settings, then explicitly set `GOJO_ENABLE_LIVE_AI=true`. A configured key is not proof that the integration works; verify it with a real authorized request. Do not expose the key to browser code.

## Video Studio

The current `video-studio/` command-line renderer uses one real Pixabay stock clip, Piper local narration and FFmpeg MP4 rendering. It is **not** text-to-video or image-to-video generation. Those provider adapters still need a real compatible service and credentials. Read [video-studio/README.md](video-studio/README.md) for setup and licensing notes.

## Current implementation boundary

The imported project is a source-code baseline, not a deployed production service. Before live use, configure the frontend auth environment, deploy the Python service, connect it to the frontend through an authenticated HTTPS bridge, test the real AI provider, configure licensed media services, and implement/test official social APIs behind the approval gate. No external publishing is enabled by default.
