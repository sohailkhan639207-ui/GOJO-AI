# GOJO AI — Real API and OAuth setup

This project is configured for three Shorts-only channels: **Anna 1**, **Anna 2**, and **Anna 3**. This document separates credentials that the current code actually reads from integrations that are still pending. A key being present is never treated as proof that a provider works.

## 1. Add these first (current backend)

| Variable | Where it goes | Purpose | Status |
|---|---|---|---|
| `VITE_SUPABASE_URL` | Website build environment | Supabase project URL used by the browser | Required |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Website build environment | Public/publishable Supabase key | Required |
| `SUPABASE_URL` | Website server environment | Supabase URL used by server functions | Required |
| `SUPABASE_PUBLISHABLE_KEY` | Website server environment | Publishable key used with the signed-in user's JWT | Required |
| `GOJO_AUTH_URL` | Python backend secrets | Same Supabase project URL; validates GOJO sessions | Required |
| `GOJO_AUTH_PUBLIC_KEY` | Python backend secrets | Same Supabase publishable/legacy anon key; never a service-role key | Required |
| `GOOGLE_API_KEY` | Python backend secrets | Gemini API key for the existing Google ADK text-draft endpoint | Required for Gemini |
| `GOJO_MODEL` | Python backend secrets | Exact Gemini model ID enabled for your Google AI account | Required for Gemini |
| `GOJO_ENABLE_LIVE_AI` | Python backend secrets | Set to `true` only after the Gemini key/model are configured | Explicit opt-in |
| `GOJO_ALLOWED_ORIGINS` | Python backend secrets | Exact HTTPS website origin allowed by CORS | Required on deployment |
| `GOJO_REQUEST_TIMEOUT_SECONDS` | Python backend secrets | Request timeout; start with `60` | Optional (default 60) |

The current Python backend reads `GOOGLE_API_KEY`. It does **not** currently read `GOJO_DEFAULT_PROVIDER`, `OPENAI_API_KEY`, or `OPENROUTER_API_KEY` for agent execution. Do not add alternate provider keys expecting them to activate an adapter.

## 2. YouTube — three separate channel connections

| Credential / setting | Where to configure it | Purpose |
|---|---|---|
| Google OAuth Web Client ID | Supabase Dashboard → Authentication → Providers → Google | Starts the real Google consent flow |
| Google OAuth Client Secret | Same Google provider settings in Supabase | Server-side OAuth client secret |
| Authorized redirect URI | Google Cloud OAuth client | Must match the Supabase callback URI shown in Supabase Google provider settings |
| YouTube Data API v3 enabled | Google Cloud project → APIs & Services | Enables channel lookup, upload and analytics API access |
| `YOUTUBE_API_KEY` | Backend secret, only when public research adapter is added | Public YouTube metadata/search; **cannot upload** |

Each Anna channel must be connected to the correct YouTube channel through Google OAuth and verified by the YouTube API. The refresh token is obtained from OAuth; do not paste it into chat, source code, browser variables, or GitHub. The secure token-storage and three-channel OAuth callback still need implementation and verification in this branch. Until then, show **Not Connected** and keep publishing disabled.

Required scopes for the future YouTube connect flow should be least-privilege: `https://www.googleapis.com/auth/youtube.readonly` for channel verification and `https://www.googleapis.com/auth/youtube.upload` for uploads. Request additional scopes only if a specific implemented feature requires them.

## 3. Video, voice and captions

| Capability | Free-first implementation | API key |
|---|---|---|
| Video assembly, crop, captions burn-in, audio mix, MP4 validation | FFmpeg on a compatible worker | None |
| Local speech synthesis | Piper or Kokoro with a model whose license is checked | None |
| Local speech-to-text | whisper.cpp or faster-whisper on compatible compute | None |
| Original AI video generation | A real local/open-source model adapter after a compatible GPU/runtime is verified | No cloud key for local inference |
| Optional licensed stock footage | Pexels or Pixabay, only if needed and each asset license is checked | `PEXELS_API_KEY` or `PIXABAY_API_KEY` |

There is currently no verified AI video-generation provider wired into GOJO AI. Do not treat stock footage plus FFmpeg as AI video generation. A provider must pass a real render test before it can be marked verified. Local/open-source software can still require a capable GPU, storage, bandwidth and electricity.

Optional cloud voice providers previously considered: Google Cloud Text-to-Speech, Google Cloud Speech-to-Text, or ElevenLabs. These may have quotas or charges; do not add them unless the account holder checks current pricing and explicitly chooses one. Local Piper/Kokoro and whisper.cpp do not need those API keys.

## 4. Keep these disabled for now

- **Instagram:** keep disconnected/disabled as previously requested. Later Instagram Graph API setup will require a Meta Developer App, `META_APP_ID`, `META_APP_SECRET`, an eligible professional Instagram account, OAuth consent, and the correct account/token permissions. No Instagram upload is implemented now.
- **OpenAI / OpenRouter:** `OPENAI_API_KEY` and `OPENROUTER_API_KEY` are optional future providers, not required for the current Gemini endpoint. They do not become active just by adding keys.
- **Creatomate / Shotstack:** `CREATOMATE_API_KEY` and `SHOTSTACK_API_KEY` are not part of the free-first build and must remain unused unless separately approved.
- **`YOUTUBE_REFRESH_TOKEN`:** do not manually enter one. The OAuth flow should obtain and store it securely after the channel owner grants consent.

## 5. Security rules

- Never paste API keys, OAuth secrets, refresh tokens, passwords, recovery codes, or service-role keys into ChatGPT, GitHub files, screenshots, or frontend `VITE_*` variables.
- Put private credentials only in the relevant provider dashboard's encrypted secrets/environment settings.
- Never expose a Supabase service-role/secret key in the browser. The current backend uses the signed-in user's bearer token and RLS.
- Do not store OAuth refresh tokens in browser local storage, public database rows, logs, or source code. The channel-token vault must encrypt them server-side before any publishing is enabled.
- A connected status requires a successful provider verification and the exact returned channel ID. Key presence alone is only `configured_not_verified`.
- Every video must be an actual rendered 9:16 MP4 before approval/publishing. A storyboard or uploaded source file is not a generated video.

## 6. Current implementation boundary

- Existing live capability: authenticated Gemini text drafts through the Google ADK endpoint, when configured and explicitly enabled.
- Existing project data: Supabase workspace, 6 departments and 30 agent definitions. This does not mean all 30 agents have real external tools or are actively running.
- Not yet verified/live: three-channel Google OAuth token vault, YouTube upload adapter, live stream ingest/clipping, AI video generation, TTS, transcription/caption pipeline, durable worker, and real analytics importer.
- Instagram remains disabled.
- All three channels are Shorts-only: vertical 9:16, no landscape output, maximum 180 seconds, default target 45 seconds. Actual publishing stays paused until real adapters pass tests and the owner approves the exact video.
