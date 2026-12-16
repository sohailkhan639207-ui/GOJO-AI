# GOJO AI — code audit and owner requirements

**Audit date:** 2026-12-16  
**Repository:** https://github.com/sohailkhan639207-ui/GOJO-AI  
**Scope:** Repository source, existing CI runs, current dashboard, ADK backend, video renderer, integration documentation, and the owner-provided GOJO reference-video notes.

This is a source-code audit, not a claim that the production website, provider accounts, or Android device have been tested. Every capability below is labelled according to evidence in this repository.

## 1. What GOJO AI currently looks like

The project is a responsive black-and-gold React/TanStack dashboard and installable Android PWA. It has pages for Overview, 30 Agents, six Departments, Research, Competitors, Scripts, Video Studio, Editor, GitHub Agent, Approvals, Calendar, Analytics, Integrations, Settings, and Activity.

Its existing backend architecture is split:
- React/TanStack website and authenticated server-side functions.
- Supabase authentication, owner-scoped workspace data, database migrations and storage foundations.
- Separate Python 3.11+ FastAPI service using Google ADK.
- Separate command-line Video Studio renderer using Pixabay stock footage, Piper speech and FFmpeg.

The dashboard is a genuine source-code project. No public production URL or deployed runtime was verified in this audit.

## 2. Owner requirements preserved

The canonical product direction remains:
- YouTube and Instagram content workflows.
- Hindi and English content and narration.
- Research, competitor review, scripts/hooks, Video Factory, editing, approvals, calendar, verified analytics and learning feedback.
- Human approval for each final render and destination before any future publishing.
- Free-first provider choices where available; never invent an integration, output, progress state or metric.
- Android-installable PWA and responsive website.
- Six existing departments and exactly 30 canonical agents. GitHub Agent remains a separate engineering utility.

Reference concepts recorded from the owner's earlier video material:
- **Viral Radar:** source-backed trend discovery with links and retrieval times.
- **Growth Loop:** recommendations from verified platform metrics.
- **Lead Catcher:** owner-authorized and consent-aware lead intake.
- **Video Factory:** brief → script → scenes → assets → voice → captions → render → preview.
- **One-Person Media Machine:** unified library, queue, calendar, approvals and analytics.

The reference videos are design guidance. They do not mean these modules or any third-party capabilities are already implemented.

## 3. Defects found and code changes in this branch

### ADK service URL parser defect
Old frontend CI logs showed a parser error in `src/lib/workspace.functions.ts` at the ADK service URL trailing-slash expression. The source contained an over-escaped regular expression, which stopped the frontend test suite before the dashboard could build.

**Change:** the URL parsing is now in `src/lib/adk-url.ts`, and `runAgentTest` calls this helper. Unit tests cover missing/blank values, whitespace and trailing slashes.

### Source evidence was not passed to the agent
The agent form said users could add context/evidence, but the server call always sent an empty evidence string.

**Change:** the agent detail form now has a separate source-evidence field; the authenticated server bridge forwards it to `POST /v1/run` and saves it with the private run input. The ADK prompt explicitly warns the model not to invent factual details when no evidence is provided and to mark unsupported claims.

### Regression tests
Added frontend tests for the ADK service URL helper and backend tests for both evidence-present and evidence-absent prompt construction. The backend test suite caught a missing `RunRequest` import in the new tests; that import has been added. Check the latest GitHub Actions run for the final result on the current branch head.

## 4. Capability status from source inspection

| Module | Current evidence | Honest status |
|---|---|---|
| Dashboard and Android PWA | React/TanStack source, PWA manifest and routes exist | Implemented foundation; live deployment/device test not verified |
| 6 departments / 30 agents | Canonical registry and database migrations | Registered; not all agents are runnable |
| Google ADK | FastAPI service and deterministic supervisor graph | Implemented foundation |
| Gemini text drafting | Limited text-supported agent subset; secure server configuration exists | Requires Cloud Run deployment, secrets and a real authenticated provider test |
| Research / Viral Radar | UI and manual topic records exist | Live trend, Reddit, keyword and YouTube research adapters not implemented |
| Competitor intelligence | Profile records and pages exist | Live collection/metrics analysis not implemented |
| Script & hooks | Editable manual records and fact-check workflow exist | Full evidence-backed AI pipeline requires live ADK and supporting sources |
| Video Factory | Storyboard/project/editor records and CLI renderer exist | UI-to-render end-to-end workflow not connected |
| Text-to-video / image-to-video | No configured generation endpoint or adapter | Not configured; no fake substitute |
| Hindi / English voice | Piper renderer can be configured with local models | Not verified until real model files and synthesis are tested |
| Stock clips and MP4 | Pixabay + Piper + FFmpeg CLI scaffold | Separate real stock-footage render mode, not AI video generation |
| Approval queue | Owner-scoped approvals, exact-project checks, audit UI | Implemented foundation; database RLS still needs deployed test |
| YouTube / Instagram | Integration UI and credential inventory only | Official OAuth, account connections and upload adapters not implemented |
| Scheduling | Calendar and schedule records exist | Planning only; no autonomous publisher |
| Analytics / Growth Loop | Metrics table and dashboard foundation | Official analytics importer not implemented; no synthetic metrics |
| Lead Catcher | Not present as a working module in current source | Requires consent-aware lead sources, schema and processing |
| GitHub Agent | UI and demo task flow exist | Live repo analysis/write actions not implemented; current sample findings are illustrative |
| 24/7 operation | Separate backend deploy configuration prepared | Not deployed, not continuously warm, no uptime/alerting SLO verified |

## 5. Deployment and 24/7 design

PR #2 adds:
- A non-root Python backend container.
- A Docker health-check workflow.
- A manual GitHub Actions Cloud Run deployment workflow using GitHub OIDC / Workload Identity Federation.
- Secret Manager references for server credentials.
- A guide for setting `GOJO_ADK_SERVICE_URL` in the existing website host.

The initial Cloud Run configuration is request-based autoscaling with minimum instances 0 and maximum 2. It may scale down while idle and can cold-start on the next request. This is a cost-conscious always-reachable service pattern, not a guarantee of an always-running warm process. A non-zero minimum instance may incur continuous cost and must only be approved by the adult account holder after checking billing.

No Cloud Run deployment, billing change, Gemini call, OAuth consent, or social publishing was performed by this audit.

## 6. Secure API integration order

1. Keep the existing Supabase project and owner-scoped authentication; never add a service-role key to the browser or ADK runtime.
2. Merge/review the infrastructure PR, then configure a Google Cloud project, narrowly scoped deployer/runtime identities, Workload Identity Federation and Secret Manager.
3. Deploy the ADK container with Gemini disabled; verify `/health` and the 6/30 registry.
4. Set the Cloud Run service URL in the website host's server-only `GOJO_ADK_SERVICE_URL` variable and redeploy the frontend host.
5. Only after an adult account holder reviews model quotas and costs, add the Gemini key to Secret Manager and explicitly enable a supported model. Test a signed-in request using supplied source evidence.
6. Add the source adapters (YouTube Data API, relevant web/Reddit sources) before showing Viral Radar or competitor research as live.
7. Choose and test a real video-generation provider before enabling text-to-video or image-to-video. Keep stock-footage edits separately labelled.
8. Select/test a Hindi + English TTS approach and a separate private asset-storage path.
9. Implement official YouTube OAuth and Instagram Graph API adapters; keep approval required per exact render and destination.
10. Add official analytics import, idempotent durable jobs, queue pause/cancel, retry/backoff, provider monitoring, audit events and Android reconnect/resume tests.

## 7. Secret hygiene

A prior saved setup note contains a credential-like Google AI Studio value. It was not copied into this repository. Treat it as exposed: revoke it in the provider console and create a replacement only through the secure provider/account process. Never paste the replacement into chat, GitHub source, screenshots or browser-exposed settings. The audit did not print the value.

## 8. Published Lovable project and GitHub synchronization

The connected Lovable project was inspected separately from GitHub:
- Lovable project: `GOJO AI`, project ID `f87fd28e-b9c8-4f12-b82c-2a75d4eb83f8`.
- Lovable reports `is_published=true`; its preview is `https://id-preview--f87fd28e-b9c8-4f12-b82c-2a75d4eb83f8.lovable.app`.
- Lovable's latest source commit reported `b5a8d7d0f1747890fd1a4e7ec4a6219c4fd87f63`; GitHub did not find that SHA in `sohailkhan639207-ui/GOJO-AI`. The two source histories are therefore not verified as synchronized.
- The Lovable source's current `src/lib/workspace.functions.ts` still writes a `demo_validation` run and explicitly says no AI/media/research/social provider was called. It does not call the separate ADK service.
- Lovable reports `status=needs_attention` with `attentionReason=out_of_credits`. This is an editor/build blocker, not a runtime health check.

**Impact:** PR #2 updates the GitHub source branch only. It does not automatically update this published Lovable project. Before release, choose one canonical source history, verify the Git integration direction, then publish a tested commit and confirm the deployed preview uses that exact commit. Do not overwrite either codebase based solely on its displayed project name.

## 9. Secret-file handling

The Lovable source-file listing includes a root `.env` path. Its contents were intentionally not opened or copied. At the time of inspection, the Lovable root `.gitignore` did not contain rules to exclude root `.env` files; its backend `.gitignore` did ignore backend environment files.

The GitHub PR branch now adds root `.env` and `.env.*` ignore rules while retaining example files. This does not remove any already tracked file and does not retroactively change the separate Lovable project. The project owner should inspect the root environment file inside the secure editor, determine whether it contains credentials, remove any tracked secret file from source history, and rotate any credential that may have been committed or shared. Never display the value in chat or paste a replacement into source code.

## 10. Prior experimental branches — do not bulk-merge

The repository contains multiple branches that diverged from `main`:
- `feature/three-channel-automation`: 14 commits ahead and 5 behind at audit time. It changed the overview, studio and server functions; its historical dashboard Actions failed on the same malformed URL-regex area. Do not merge wholesale.
- `integration/full-audit-brahma-openultron`: 54 commits ahead and 5 behind. It contains a curated YouTube/Instagram prompt-reference loader and an integration/license/security audit. Its branch Actions history showed a backend test success, but that is not a complete frontend/container/release validation.
- `integration/openultron-voice-brain-agent`: 55 commits ahead and 5 behind. It overlaps the same skill-loader work and includes extra OpenUltron/voice integration documentation. It has not been integrated into `main`.

Useful findings from the prior integration audit:
- OpenUltron is an Apache-2.0 sidecar candidate with upstream NOTICE obligations and a declared Python 3.11–3.13 range. Keep it isolated from GOJO's existing ADK dependency environment; review each non-destructive tool before adding a narrow authenticated adapter.
- Brahma Echo is source-available under separate terms and is a Windows desktop companion, not an Android service. The prior code audit documented unauthenticated admin endpoints, non-TLS gateway traffic by default and plaintext local key storage. Keep it out of GOJO's public repository and disconnected unless those issues are independently remediated and license permissions are confirmed.
- The old YouTube/Instagram skill files were catalogued as prompt-reference-only, not executable adapters. They do not connect social accounts, fetch verified analytics or publish content.

The previous integration audit documents remain on their own branches for review. This PR does not import their source assets or merge their code. Adopt only individually reviewed, licensed and tested pieces into the canonical branch.

## 11. Release checklist

- [ ] Review and merge PR #2 after CI and human code review.
- [ ] Configure Google Cloud and Secret Manager under an adult account holder.
- [ ] Deploy backend with Gemini disabled and verify health.
- [ ] Configure the website server-side ADK URL.
- [ ] Run a signed-in Gemini request with supplied evidence.
- [ ] Verify Supabase RLS, storage permissions and approval triggers in the deployed project.
- [ ] Test PWA install, refresh, offline fallback and resume on Android.
- [ ] Implement and verify real research, TTS, AI video, OAuth publishing and analytics adapters.
- [ ] Run frontend tests, dashboard build, backend tests and container health checks on the final commit.

**Definition of honest completion:** a module is marked live only after a real authorized provider/platform response, validated output, owner-scoped persistence and an automated regression test. A key being present or a dashboard button being visible is not proof of a working integration.
