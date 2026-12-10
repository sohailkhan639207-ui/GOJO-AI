# GOJO AI — production integration matrix

This document is the implementation contract for completing the existing GOJO AI repository.
It distinguishes working code from configuration and unimplemented adapters. A credential being
present is never reported as a verified connection.

## Product scope

- Android-installable PWA + responsive web dashboard.
- Existing six departments and 30 specialist agents remain the canonical registry.
- Google ADK Python service is the orchestration runtime; the website calls it through an
  authenticated HTTPS server-side bridge.
- Video Studio supports script -> scenes -> media generation/import -> narration -> captions ->
  FFmpeg render -> preview -> human approval -> scheduled upload -> verified analytics.
- Every stage stores owner-scoped records, provider/job IDs, timestamps, usage/cost, errors,
  source/licence metadata and artifact paths.

## Provider and credential inventory

Store every secret only in the backend host's secret manager. Never use VITE_ for private keys,
commit .env files, or paste credentials into chat.

| Capability | Required configuration | Required real verification |
|---|---|---|
| Gemini / Google ADK | GOOGLE_API_KEY, GOJO_MODEL, GOJO_ENABLE_LIVE_AI=true | Authenticated prompt returns provider output; record model and request ID |
| Supabase | GOJO_AUTH_URL, GOJO_AUTH_PUBLIC_KEY; frontend VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY | Login, owner-scoped read/write, storage upload and RLS checks |
| Video generation | GOJO_VIDEO_PROVIDER, provider-specific server API key, model/endpoint, webhook secret if used | Submit real prompt, poll provider job, download a playable generated clip; save provider job ID |
| Voice generation (cloud option) | GOJO_TTS_PROVIDER and provider-specific API key/voice IDs | Generate and play real Hindi and English audio; record voice/model/license |
| Voice generation (local option) | PIPER_BIN, PIPER_HI_MODEL, PIPER_EN_MODEL | Run actual Piper synthesis for both languages; verify nonempty playable audio |
| Stock footage (optional fallback) | PIXABAY_API_KEY | Search and download a real asset; retain source URL, creator and licence/attribution metadata |
| Rendering | FFMPEG_BIN and writable private OUTPUT_DIR | Render a real MP4, inspect codec/duration/dimensions and verify audio/video streams |
| YouTube upload | GOJO_YOUTUBE_CLIENT_ID, GOJO_YOUTUBE_CLIENT_SECRET, OAuth refresh token, upload scope | OAuth consent, channel identity, resumable upload to private/unlisted test visibility, API response/video ID |
| Instagram publishing | Meta app ID/secret, Instagram professional account, page/account IDs, long-lived token, required publishing permissions | OAuth/account identity check, container processing and publish response/media ID |
| Analytics | Platform-specific read permissions/tokens | Import only API-returned metrics with source and captured_at timestamp |

Provider names and secret names must be finalized only after the owner selects the actual video/TTS
providers. Do not invent a generic key and label it connected. YouTube and Instagram have distinct
OAuth flows and platform eligibility requirements; do not reuse one platform token for another.

## Agent execution contract

1. Keep all 30 named agents in six departments. GitHub Agent remains a separate engineering utility.
2. Every agent declares: slug, department, purpose, input schema, output schema, required provider,
   supported capabilities, timeout, retry policy and cost/usage accounting.
3. Agents may only report completed after the real adapter returns validated output.
4. Use explicit states: configuration_required, configured_not_verified, queued, running,
   completed, failed, adapter_not_implemented, awaiting_human_approval.
5. No fabricated research, metrics, media URLs, progress, provider health, uploads or success states.
6. Research agents must return source URLs and retrieval timestamps. Unsupported claims are marked.
7. Media agents return durable private asset references and metadata, not pretend local paths are public.
8. Supervisor routing is deterministic/allowlisted. Models do not grant themselves permissions or
   invoke publishing, OAuth, billing or approval tools.

## Video Studio requirements

- User can choose: AI text-to-video, image-to-video, stock-footage edit, or upload own footage.
- AI generation is available only when a real configured provider supports the selected mode.
  If not configured, show a blocking setup state; never silently substitute stock footage.
- Generate Hindi or English narration using a real selected TTS engine or local Piper model.
- Allow voice selection, preview, regeneration and script editing; disclose provider/model.
- Create scene plan, captions/subtitles, title/description/tags and thumbnail as separate assets.
- Render with FFmpeg only after all required source assets exist; validate output before marking ready.
- Keep all generated assets private until the owner explicitly chooses to share/publish them.
- Preserve source/licence/attribution data for every third-party media asset.

## Publishing and automation requirements

- Add a clear Automatic upload option for approved scheduled jobs, not an approval bypass.
- Before a job can enter the queue: exact video project is approved, target account belongs to the
  authenticated owner, platform token is valid, asset meets platform constraints, and schedule is valid.
- Human approval is mandatory for each final video and target platform. A changed render invalidates
  the prior approval and requires review again.
- Use server-side OAuth, least-privilege scopes, encrypted token storage, refresh/expiry handling,
  idempotency keys, resumable uploads, retry/backoff and platform rate-limit handling.
- Provide a dry-run/preview only as a clearly labeled non-publishing check; never call it an upload.
- Record platform response IDs and URLs only after the official API confirms publication.
- Include a global pause switch, per-account disconnect, job cancellation and audit log.
- Never publish automatically to a public audience before the owner explicitly selects the
  destination, visibility and schedule for that approved job.

## Security and reliability acceptance tests

- Tenant isolation/RLS for agents, projects, media, approvals, tokens, jobs and analytics.
- No provider secret appears in browser bundles, logs, exception text or API responses.
- OAuth state/PKCE and callback validation; encrypted refresh tokens; CSRF protection.
- Approval cannot be forged by client booleans or another user's approval row.
- Idempotent retries do not create duplicate posts.
- Expired/revoked tokens, quota exhaustion, provider timeouts and malformed media fail visibly.
- A provider outage never falls back to synthetic output.
- Android mobile layout, PWA install, upload/resume, background-job status and reconnect flows tested.
- Run backend tests, frontend tests, lint, type-check and production build before release.

## Current known boundary (from repository audit)

The current repo already has the dashboard, 30-agent registry, Supabase workspace, a Python ADK
text-drafting subset, approval-gate checks and a Pixabay + Piper + FFmpeg stock-footage renderer.
It does not yet have a configured AI text-to-video provider, a cloud TTS adapter, an active
YouTube/Instagram OAuth publishing adapter, durable ADK job orchestration, or a deployed/verified
Python service. Existing demo workflow and agent test actions must remain visibly labeled until
replaced by real adapters.
