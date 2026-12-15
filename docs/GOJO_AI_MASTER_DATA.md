# GOJO AI — Master Data & Build Specification

**Repository:** https://github.com/sohailkhan639207-ui/GOJO-AI  
**Document status:** Baseline inventory and implementation plan  
**Last reviewed:** 2026-12-15  
**Product boundary:** GOJO AI is separate from ADHEERA AI and MATRA AI.

> This document distinguishes repository evidence from proposed work. A registered agent, environment variable, UI label, or credential does not prove that an integration is live.

## 1. Product goal

GOJO AI is an Android-installable PWA and web-based social content command center. The intended workflow is:

Research → competitor insights → script/hooks → video creation → voice/captions/editing → human approval → scheduled publishing → verified analytics → learning/growth feedback.

The product should support YouTube and Instagram workflows, Hindi and English content, and a single-owner command center. Publishing must remain approval-gated. The app must never claim a generation, upload, metric, or connection succeeded unless the relevant provider/API confirms it.

## 2. Repository baseline — observed

| Area | Observed in source | Boundary / verification still needed |
|---|---|---|
| Frontend | React + TypeScript + TanStack Start; responsive black/gold dashboard | Build, mobile navigation and live deployment need end-to-end verification |
| Android | PWA/installable web app configuration | Real device install/offline/resume testing required |
| Auth/data | Supabase auth/database integration and migration history | Verify owner-scoped access, RLS and storage policies in deployed project |
| Agent registry | Six departments, exactly 30 named agents | Registry entries are not proof of runnable adapters |
| Python runtime | Separate Python 3.11+ Google ADK service | Must deploy to Python-capable host; frontend host does not run it |
| AI text | Limited evidence-grounded text drafting for supported registry agents | Requires Google API key, explicit live enablement and real authenticated test |
| Video renderer | video-studio scaffold: Pixabay stock clip + Piper narration + FFmpeg MP4 render | This is stock-footage assembly, NOT text-to-video or image-to-video generation |
| Approval | Backend publishing eligibility check fails closed | No active official YouTube/Instagram upload adapter confirmed |
| GitHub Agent | UI/task foundation exists | Full repository-analysis/refactor execution requires separate verification |
| Analytics | Dashboard/workflow foundation | Real platform metrics adapter not confirmed |

## 3. Canonical 30-agent registry

The following names and purposes are taken from `backend/gojo_adk/registry.json`. Keep these canonical unless the owner explicitly approves a registry change.

### Department 1 — Researcher
1. **Trend Spotter** (`trend-spotter`) — emerging topics from configured sources.
2. **Reddit Miner** (`reddit-miner`) — recurring questions and language from relevant discussions.
3. **YouTube Scout** (`youtube-scout`) — relevant YouTube content through an authorized data source.
4. **Keyword Finder** (`keyword-finder`) — source-backed keyword clusters and intent.
5. **Topic Ranker** (`topic-ranker`) — ranks supplied topics using transparent criteria and evidence.

### Department 2 — Competitor Researcher
6. **Competitor Finder** (`competitor-finder`) — comparable public creator/brand candidates.
7. **Profile Analyzer** (`profile-analyzer`) — verified positioning and content patterns.
8. **Video Analyzer** (`video-analyzer`) — observable structure from supplied videos/transcripts.
9. **Viral Outlier Finder** (`viral-outlier-finder`) — unusual supplied performance data vs baseline.
10. **Strategy Tracker** (`strategy-tracker`) — verified competitor snapshot changes over time.

### Department 3 — Script Writer & Hooks
11. **Style Learner** (`style-learner`) — style guide from user-supplied examples.
12. **Script Writer** (`script-writer`) — structured script from approved topic and cited evidence.
13. **Hook Generator** (`hook-generator`) — opening hook options grounded in the script.
14. **Hook Scorer** (`hook-scorer`) — scores clarity, relevance and specificity.
15. **Fact Checker** (`fact-checker`) — checks claims against supplied sources.

### Department 4 — Video Generator
16. **AI Avatar** (`ai-avatar`) — avatar footage only through a configured compatible provider.
17. **Voice Generator** (`voice-generator`) — licensed narration through configured speech provider.
18. **Scene Builder** (`scene-builder`) — editable scene plan and configured scene assets.
19. **B-Roll Finder** (`b-roll-finder`) — licensed supporting footage from configured sources.
20. **Lip Sync Agent** (`lip-sync-agent`) — synchronizes supplied avatar footage and narration using a configured provider.

### Department 5 — Video Editor
21. **Cut Agent** (`cut-agent`) — edit decision list from supplied media and timings.
22. **Caption Agent** (`caption-agent`) — editable captions from verified transcript/timing.
23. **Sound Agent** (`sound-agent`) — audio balance and licensed sound suggestions.
24. **Transition Agent** (`transition-agent`) — transition plan from edit list.
25. **Thumbnail & Cover Agent** (`thumbnail-cover-agent`) — cover concepts from approved assets when image provider exists.

### Department 6 — Approval Taker
26. **Approval Desk** (`approval-desk`) — human review request and audit event.
27. **Feedback Fixer** (`feedback-fixer`) — revision plan from reviewer comments; cannot auto-approve.
28. **Scheduler** (`scheduler`) — schedules only explicitly approved videos.
29. **Auto Uploader** (`auto-uploader`) — official platform adapter only; never simulates publication.
30. **Analytics Loop** (`analytics-loop`) — imports verified metrics and evidence-backed feedback.

**Separate utility:** GitHub Agent is an engineering utility and is not part of the 30-agent registry.

## 4. Existing agent execution boundary

The repository registry marks only a subset as `text_supported=true`. The ADK service instantiates only supported text-drafting nodes. The other agents remain registered definitions until their real source/media/social/human adapters are implemented.

Use explicit runtime states:
- `configuration_required`
- `configured_not_verified`
- `queued`
- `running`
- `completed`
- `failed`
- `adapter_not_implemented`
- `awaiting_human_approval`

Do not show a registered agent as live merely because it appears in the UI. Completed means a real adapter returned validated output. Research must include source URLs and retrieval time. Analytics must include source platform and capture time.

## 5. Video Studio — required end-to-end design

1. Project brief: platform, language, niche, audience, duration, aspect ratio and content goal.
2. Research package: source-backed ideas, keywords, competitor references and evidence notes.
3. Script: hook, narration, scene beats, CTA, title, description and tags.
4. Scene plan: visual direction, shot list, asset requirements and editable timeline.
5. Media input modes:
   - AI text-to-video — only when an actual configured provider supports it.
   - Image-to-video — only when an actual configured provider supports it.
   - Stock-footage edit — only with real licensed media and attribution records.
   - Upload own footage — owner-provided files.
6. Voice: real selected Hindi/English TTS or local Piper model; disclose engine/model and allow preview.
7. Captions: derive from verified transcript/audio timing; keep editable.
8. Edit/render: FFmpeg render from existing assets; validate codec, dimensions, duration and audio/video streams.
9. Preview: private artifact with provenance, licence, provider job ID and timestamps.
10. Approval: owner reviews the exact render and each destination separately.
11. Schedule/publish: official API only; record platform response ID/URL after confirmed response.
12. Analytics: import only metrics returned by official authorized API.

If text-to-video or image-to-video is not configured, show a blocking setup state. Do not silently replace it with stock clips. A stock render must be labeled stock-footage edit, not AI-generated video.

## 6. Video references supplied by owner

Two uploaded reference videos were previously inspected:
- `1000137507.mp4` — title visible as “7 GROWTH BOTS RUN YOUR ENTIRE SOCIAL MEDIA”.
- `1000137508.mp4` — title visible as “One-Person Media Machine”.

Previously observed concepts/labels include Growth Loop, Lead Catcher, Viral Radar and Video Factory. These are reference-product concepts, not evidence that matching GOJO AI features are already implemented. Any unclear small on-screen labels should be rechecked against the original videos before being treated as exact requirements. No full transcript is asserted here.

## 7. Reference-product concepts to incorporate as proposed modules

- **Viral Radar:** trend discovery from configured sources, source links, timestamps and filters.
- **Growth Loop:** review verified platform performance and suggest evidence-based next experiments.
- **Lead Catcher:** capture/manage leads only through owner-authorized sources and consent-aware workflows.
- **Video Factory:** project-to-script-to-scenes-to-assets-to-render workflow with clear provider status.
- **One-Person Media Machine:** unified queue, calendar, approvals, content library and analytics workspace.

These are proposed product modules inspired by the supplied reference videos. They are not claimed as complete/live features.

## 8. Integration and API inventory

Secrets must be stored only in backend host secret settings or an ignored local backend `.env`. Never commit keys, expose private keys in `VITE_*`, or paste secrets into chat.

| Capability | Current/required configuration | Real acceptance check |
|---|---|---|
| Gemini / Google ADK | `GOOGLE_API_KEY`, `GOJO_MODEL`, `GOJO_ENABLE_LIVE_AI=true` | Authenticated request returns actual provider output and request/model metadata |
| Supabase | Existing project URL and publishable/anon key; frontend `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`; backend `GOJO_AUTH_URL`, `GOJO_AUTH_PUBLIC_KEY` | Login, owner-scoped read/write, storage upload and RLS tests |
| YouTube research | YouTube Data API v3 key (public metadata/search) | API response, quota and source attribution recorded |
| YouTube publishing | OAuth client ID/secret, owner consent and required upload scope | Verify channel identity; private/unlisted test upload; store official video ID |
| Instagram publishing | Meta app, Instagram professional account, page/account IDs, long-lived token and publishing permissions | Verify account identity, media container processing and official publish response |
| Stock media | Pixabay currently referenced by renderer; optional Pexels adapter requires separate implementation/config | Download actual asset and store source, creator and licence/attribution |
| Local voice | Piper binary and Hindi/English voice models | Generate playable audio and record model/licence |
| Cloud voice | Select one provider and server-side credentials | Generate real audio; record provider, model and voice |
| Video generation | Select provider supporting required text-to-video/image-to-video mode | Submit real job, poll status, download playable clip and store provider job ID |
| Rendering | FFmpeg binary and private output directory | Inspect MP4 streams, codec, duration, dimensions and audio |
| Storage | Existing Supabase Storage or separately configured private object storage | Upload/download under owner-scoped access |
| Analytics | Official platform read scopes/tokens | Import only returned metrics with source and capture timestamp |

Do not collect optional API keys before choosing the actual provider and implementing its adapter. A key alone is not an integration.

## 9. Security, privacy and publishing controls

- Keep provider keys, OAuth secrets and refresh tokens server-side only.
- Use per-owner authorization and RLS for projects, media, approvals, accounts, jobs and analytics.
- Use OAuth state/PKCE and callback validation; encrypt refresh tokens at rest.
- Never let an AI model approve content, grant itself permissions or directly invoke publishing.
- Approval is required for each final render and each destination. A changed render invalidates prior approval.
- The owner must select account, audience visibility and schedule explicitly.
- Provide global pause, per-account disconnect, cancellation, audit log and idempotent retry.
- Never report success without an official provider/platform response.
- No public posting should occur without explicit owner action and approval.

## 10. Implementation phases

### Phase 1 — Inventory and baseline
- [x] Inspect repository README, backend README, API setup, production matrix and canonical agent registry.
- [x] Record six departments and 30 exact agent names.
- [ ] Recheck frontend routes, video-studio files, migrations, tests and CI status.
- [ ] Run backend tests, frontend lint/type-check/build and record actual results.

### Phase 2 — Core runtime
- [ ] Verify Supabase auth and owner-scoped service calls.
- [ ] Deploy Python ADK service to an approved Python host.
- [ ] Add authenticated HTTPS frontend-to-ADK bridge.
- [ ] Add durable jobs, bounded retries, cancellation, rate limits and usage accounting.
- [ ] Verify supported Gemini text agents with real requests.

### Phase 3 — Research and growth
- [ ] Implement source adapters for trend, Reddit and YouTube research.
- [ ] Store source URLs, retrieval timestamps and evidence.
- [ ] Implement competitor snapshots and verified metrics analysis.
- [ ] Implement Growth Loop and Lead Catcher with consent-aware data handling.

### Phase 4 — Video Factory
- [ ] Implement provider adapter for selected text-to-video service.
- [ ] Implement provider adapter for selected image-to-video service.
- [ ] Add real voice provider or validated Piper local setup.
- [ ] Add transcript/caption generation and editable timeline.
- [ ] Validate FFmpeg outputs and asset licences.

### Phase 5 — Social publishing and analytics
- [ ] Implement official YouTube OAuth/upload.
- [ ] Implement official Instagram publishing flow for eligible account types.
- [ ] Enforce per-render/per-destination human approval.
- [ ] Add verified analytics ingestion and platform response receipts.

### Phase 6 — Production verification
- [ ] Test Android PWA install, uploads, reconnect and background job status.
- [ ] Test RLS/tenant isolation and secret-leak prevention.
- [ ] Test provider failures, expired tokens, quota limits and duplicate retries.
- [ ] Run all automated tests and record deployment/version details.
- [ ] Publish a truthful readiness report with remaining blockers.

## 11. Definition of done

GOJO AI is production-ready only when each advertised capability has:
1. A real configured provider or local engine.
2. A server-side adapter with typed input/output and bounded timeout/retry.
3. A real end-to-end test with provider/platform response evidence.
4. Secure owner-scoped storage and auditable job history.
5. Honest UI states for missing configuration, failure and success.
6. Documentation of cost/quota, data handling and licence/terms.
7. Human approval wherever content is published externally.

## 12. Source files reviewed

- `README.md`
- `roadmap.md`
- `docs/PRODUCTION_INTEGRATION_MATRIX.md`
- `docs/API_SETUP.md`
- `backend/README.md`
- `backend/.env.example`
- `.env.example`
- `backend/gojo_adk/registry.json`

This document is a source-grounded inventory and build contract. It is not a claim that deployment, external API authorization, live video generation, or social publishing has been completed.
