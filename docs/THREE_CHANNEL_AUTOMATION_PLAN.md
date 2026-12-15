# GOJO AI — Three-channel free/open-source automation blueprint

This is a repository implementation contract for the owner's three YouTube channels. It is a configuration and engineering plan, **not a claim that OAuth, video generation, rendering, or publishing is already live**. All three channels are Shorts-only: vertical 9:16 output, a 45-second default target, and a hard maximum of 180 seconds. Landscape and long-form output are rejected.

## Channel profiles

### Channel 1 — Anna 1 (Live-to-Viral Shorts)
- Format: Shorts only, 9:16 vertical, target 45 seconds, maximum 180 seconds.\n- Purpose: turn the owner's own live broadcasts, locally supplied recordings, or streams for which the owner has documented clipping/republication permission into original vertical highlight edits.
- Ingest: accept an uploaded recording or an authenticated/authorized stream ingest. A YouTube URL or public live listing is metadata, not permission to download/rebroadcast its media.
- Pipeline: source-rights check -> transcript/caption extraction -> candidate moment ranking (speech peaks, topic changes, chat signals only where legitimately available) -> human clip review -> vertical 9:16 crop -> subtitles -> original title/description -> render validation -> approval -> scheduled upload.
- Never scrape, rip, or re-upload arbitrary third-party YouTube livestreams. Never assume that public visibility grants reuse rights.
- Store source owner, permission/license evidence, source URL or private storage key, source timestamps, transcript provenance and edit lineage.

### Channel 2 — Anna 2 (Original AI Video + AI Thumbnail)
- Format: Shorts only, 9:16 vertical, target 45 seconds, maximum 180 seconds.\n- Purpose: publish original videos generated from owner-approved prompts/scripts, with a separately generated thumbnail.
- Pipeline: topic brief -> source-backed script -> scene plan -> locally hosted/open-source generation adapter when a suitable GPU is available -> local TTS or owner-supplied narration -> FFmpeg render -> thumbnail generation -> preview -> approval -> scheduled upload.
- Keep image/video generation providers pluggable. Mark a provider unavailable until a real test render succeeds. Do not silently replace AI footage with stock footage.
- Default to local/open-source components; cloud free tiers are optional and quota-limited, never assumed to be unlimited or free forever.
- Record model/version, license, prompt, source assets and output checksum.

### Channel 3 — Anna 3 (Rain & Nature)
- Format: Shorts only, 9:16 vertical, target 45 seconds, maximum 180 seconds.\n- Purpose: original rain, monsoon, clouds, nature ambience and educational weather/nature videos.
- Sources: owner-recorded footage/audio, public-domain material, or material with a verified license allowing editing and monetized/public redistribution.
- Pipeline: topic/season plan -> script or ambience plan -> licensed/original visual and audio assets -> captions where relevant -> FFmpeg render -> thumbnail/title/metadata -> preview -> approval -> scheduled upload.
- Do not fabricate current weather conditions. If a video states live/current weather, require a trustworthy weather source and capture timestamp.

## Channel separation and controls

- Create three independent channel profiles named **Anna 1**, **Anna 2**, and **Anna 3**, with a display name, purpose, content rules, schedule, default language, upload visibility, connected YouTube channel ID and OAuth connection status.
- Connect each channel with its own explicit Google OAuth consent. Do not store refresh tokens in browser storage, source files, or logs.
- Enforce account ownership: a job can publish only to the exact channel selected by its owner.
- Default upload visibility is private during integration testing. Public publishing is enabled only after the owner explicitly configures that channel and approves the exact rendered asset.
- Keep the existing human approval/audit gate. A changed render, title, thumbnail, target channel or visibility invalidates prior approval.
- Include per-channel pause/resume, global kill switch, queue inspection, retry/cancel, token disconnect and audit log.
- Use idempotency keys and resumable upload; retry transient failures with bounded exponential backoff. Never retry permanent policy, permission, copyright or invalid-media failures indefinitely.

## Open-source/free-first runtime

- Python + FastAPI for backend adapters; Google ADK remains the existing agent orchestration base.
- FFmpeg for deterministic video assembly, crop, audio mix and validation.
- Whisper.cpp or faster-whisper for local transcription when compatible compute is available; Piper for local speech synthesis with model-license review.
- SQLite for local single-host queue development; PostgreSQL/Supabase for deployed multi-user data.
- A durable worker (for example a self-hosted queue/worker) must run on an always-on host for continuous operation. Android Termux can be a development/control environment but is not a reliable 24/7 production host.
- Keep all optional external APIs disabled by default. No paid service is activated automatically.
- "Free/open source" describes software licensing, not electricity, storage, bandwidth, GPU hosting, API quotas or uptime. Three years of guaranteed 24/7 hosting cannot be promised at zero cost.

## Required implementation states

Use explicit states only: `not_configured`, `configured_not_verified`, `verified`, `queued`, `running`, `awaiting_review`, `approved`, `scheduled`, `uploading`, `published`, `retry_wait`, `failed`, `blocked_rights`, `blocked_quota`, `paused`.

Never show a green/connected/published state based only on the presence of a key. A published state requires a successful official YouTube API response and a returned video ID.

## Acceptance tests before enabling automation

1. All three OAuth connections identify the correct channel IDs; cross-channel publishing is rejected.
2. Channel 1 rejects sources without owner ownership or documented reuse permission.
3. Channel 1 produces a real playable vertical MP4 with transcript/caption timing and source lineage.
4. Channel 2 produces a real AI-generated clip and a distinct thumbnail using configured open-source/local models; absent GPU/model returns a clear blocked state.
5. Channel 3 preserves verified asset licenses and does not claim current weather without a source/timestamp.
6. FFmpeg output checks codec, dimensions, duration, audio/video streams and non-empty file size.
7. Publishing tests use private visibility first; public visibility requires explicit owner setting and per-asset approval.
8. Duplicate retries cannot create duplicate uploads; expired OAuth, quota exhaustion and network failures are visible and recoverable.
9. Backend secrets never appear in frontend bundles, database client-visible rows, logs or API responses.
10. CI runs backend tests, frontend tests, lint, type-check and production build.

## Official platform constraints

YouTube Data API uploads require OAuth authorization; an API key alone cannot upload to a user's channel. API quotas and upload limits are subject to Google's current quota configuration and policy. Review the current official docs before enabling production uploads:
- https://developers.google.com/youtube/data/getting-started
- https://developers.google.com/youtube/v3/docs/videos/insert
- https://developers.google.com/youtube/data/live/getting-started

## Current repository boundary

The existing GOJO-AI repository has a React/TanStack dashboard, Supabase workspace, 30-agent registry, a limited Google ADK text-drafting backend, a Pixabay/Piper/FFmpeg renderer scaffold, and a fail-closed publishing check. It does **not** yet contain a verified three-channel OAuth publisher, a durable 24/7 worker, live-to-Shorts ingestion/clipping, or an operational open-source AI video/thumbnail generator. This blueprint defines the next implementation milestone without misrepresenting those missing adapters as complete.
