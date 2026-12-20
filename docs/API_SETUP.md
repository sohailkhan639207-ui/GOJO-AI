# GOJO AI — API setup checklist

This file distinguishes credentials used by the current code from future provider adapters. Adding a key does not automatically implement an adapter.

## 1. Required for the current AI text-draft milestone

| Environment variable | Where to get it | Purpose |
|---|---|---|
| `GOOGLE_API_KEY` | Google AI Studio / Gemini API | Calls the Gemini model from the Python Google ADK service. |
| `GOJO_MODEL` | A model ID supported by the Gemini API account | Selects the model; choose a low-cost/available model and check current quotas before enabling. |
| `GOJO_ENABLE_LIVE_AI` | Adult account owner sets in deployment only after review | Master opt-in switch. Defaults to `false`. |
| `GOJO_AUTH_URL` | Existing GOJO Supabase project URL | Validates the signed-in user's bearer token. |
| `GOJO_AUTH_PUBLIC_KEY` | Existing Supabase publishable/anon key used by this project | Auth client configuration for the ADK service. It is not a service-role key. |
| `GOJO_ALLOWED_ORIGINS` | Your deployed GOJO website origin | Exact browser origin allowed to call the service. |
| `GOJO_REQUEST_TIMEOUT_SECONDS` | Choose 60 initially | Server request timeout (1–120 seconds). |
| `GOJO_ENABLE_OPENROUTER_FALLBACK` | Adult account owner sets to `true` only after reviewing separate billing | Allows a retry through OpenRouter only after Gemini fails. Defaults to `false`. |
| `GOJO_OPENROUTER_MODEL` | Exact model slug from OpenRouter | Model used only for the fallback request. |
| `OPENROUTER_API_KEY` | OpenRouter account secret | Store in Secret Manager only; never commit or expose in browser code. |

The existing frontend also reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` at build time (or `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` for server runtime). These belong in the frontend hosting environment. They are public/publishable values, not service-role secrets.

## 2. Optional integrations — collect only when that feature is ready

| Feature | Provider / credential | Needed for |
|---|---|---|
| YouTube research | YouTube Data API v3 API key | Public video/channel search and metadata within quota. |
| YouTube publishing | Google OAuth 2.0 Web/Desktop client ID + client secret, and user consent | Uploading to the user's own channel. An API key alone cannot upload. Use least-privilege scopes. |
| Stock footage | Pexels API key | Search licensed stock video/photos; check each asset's license and attribution rules. |
| OpenRouter fallback | OpenRouter API key + exact model slug | Implemented as an opt-in retry after Gemini failure; can incur separate charges and remains disabled by default. |
| Speech / voice | Google Cloud Text-to-Speech credentials OR a chosen speech provider key | Narration generation; not wired by the current ADK text endpoint. |
| Speech recognition | Google Cloud Speech-to-Text credentials OR a chosen transcription provider key | Transcription and captions; not wired yet. |
| Generated video / avatar | A selected video-generation provider's API key | Video/avatar generation; provider, pricing and rights must be reviewed before implementation. |
| File storage | Cloudflare R2 access key + secret + bucket + endpoint, or Supabase Storage | Store generated media. Not required for current text drafting. |
| Observability | Sentry DSN (optional) | Error monitoring; never send prompts/secrets in logs. |

Do not sign up for all optional services at once. Pick one provider for each capability, check current terms, age eligibility, pricing and quota, and integrate it behind a server-side adapter before adding its key.

## 3. Safe secret handling

- Never paste API keys, OAuth client secrets, refresh tokens, passwords or recovery codes into ChatGPT, GitHub source files, screenshots, or frontend `VITE_*` variables.
- Add secrets only in the backend host's encrypted Environment Variables / Secrets page. For local testing, use `backend/.env`, which must remain ignored by Git.
- If a secret is ever committed or shared, revoke/rotate it immediately.
- Do not create or share a Supabase service-role key for this setup. The current ADK backend uses the signed-in user's bearer token for owner-scoped reads.
- Keep publishing disabled until the user has connected their own account and explicitly approved the exact video. The current publishing gate is a check only; no upload adapter is implemented.

## 4. Current implementation status

- The Python Google ADK service supports Gemini text drafts for registry agents marked `text_supported`; OpenRouter fallback is code-wired but requires separate owner opt-in and real acceptance testing.
- The registry retains six departments and 30 agents.
- Research discovery, video/avatar generation, speech, stock search, editing/rendering, analytics and social publishing adapters are not implemented by the current ADK service. They must not be shown as live just because a key is present.
- The frontend and backend still need a deployed HTTPS bridge and end-to-end verification before the website can call the ADK service.
