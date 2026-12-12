# GOJO AI — External Skills and Repository Compatibility Audit

**Scope:** Brahma-Echo, OpenUltron, and the ten additional repositories supplied by the project owner.  
**Target:** `sohailkhan639207-ui/GOJO-AI`  
**Audit branch:** `integration/full-audit-brahma-openultron`  
**Audit date:** 2026-12-12

## Executive decision

Do not merge these repositories as one application or install every dependency into GOJO's existing Python environment. GOJO currently has a React/TypeScript PWA and a separate Python 3.11+ Google ADK service. Its backend has a static six-department / 30-agent registry, authenticated private routes, and no generic external-skill loader yet.

Use a **curated skill catalog + isolated adapters**:
- Import reviewed Markdown skill instructions only where GOJO has an explicit skill loader and attribution/notice files.
- Keep large application/tool repositories as separate sidecars or optional developer tools.
- Keep all external actions disabled until their specific authentication, authorization, data-scope, rate-limit, and approval checks pass.
- Do not claim a provider, renderer, MCP server, or publisher is ready merely because a repository or API key is configured.

## Repository-by-repository review

| Repository | License / runtime facts checked | GOJO decision |
|---|---|---|
| `kaomei/stickman-video-director` | MIT. Source SKILL.md, OpenAI agent metadata and LICENSE now staged in `skills/external/stickman-video-director/`; the upstream skill points to 101 reference guides and 1,524 media files (~745 MB), not copied. Code Engine needs a real isolated renderer/FFmpeg; Model Engine may need paid external video credits. | **Source staged, runtime disabled.** GOJO wrapper is planning/draft-only; no scripts, dependencies, renderer, provider calls or publishing enabled. Full references/media require separate review; preserve per-asset licenses and explicit cost approval. |
| `Jakeschincariol/youtube-agent-skill` | MIT. Eleven YouTube workflow skills and six dependency-free Python tools. README says it drafts/analyses but does not publish. | **Good first skill-pack candidate.** Port selected skills (script, packaging, retention, Shorts, SEO, chapters) into GOJO's skill contract; preserve MIT notice. No publishing capability is implied. |
| `calesthio/OpenMontage` (current upstream resolves to `OpenMontageInc/OpenMontage`) | AGPL-3.0. README lists Python 3.10+, FFmpeg and patched Node 22/24/26 requirements, with multi-stage video production. | **Do not vendor into GOJO's public repository at this stage.** AGPL network-service obligations need an explicit licensing decision. Evaluate as a separately deployed service only after dependency, security, and licensing review. |
| `PrimeIntellect-ai/prime-agent` | MIT. Self-improving RLM harness with persistent Python execution, child agents, background sessions and project-command execution. Its README warns generated Python/commands run with the user's permissions and are not sandboxed. | **Do not embed as a GOJO production agent.** If evaluated, use a disposable isolated workspace/container, strict resource limits, filesystem/network allowlists and human review. No autonomous repository writes in the GOJO service. |
| `K-Dense-AI/scientific-agent-skills` | MIT. Agent Skills collection; repository tooling declares Python `>=3.13` and includes a skill security scanner/test tooling. Maintainers warn not to install the entire community collection without reviewing individual skills. | **Curated subset only.** Select research skills by use case, inspect each SKILL.md/scripts/dependencies, run the scanner and per-skill tests. Do not bulk-install dependencies into GOJO ADK. |
| `msitarzewski/agency-agents` | MIT. Large collection of Markdown specialist-agent profiles. Its install/convert scripts write into external coding-agent configuration directories. | **Prompt/profile source only.** Select and adapt named role definitions to GOJO's existing 30-agent registry; do not run upstream installer scripts against the GOJO deployment. Preserve MIT notice for copied material. |
| `thedotmack/claude-mem` | Apache-2.0. Node requirement `^20.19 || >=22.12`; stores memory locally, cloud sync is opt-in, anonymous analytics are on by default according to README. Captures agent-session context through hooks/worker. | **Optional isolated memory sidecar; not enabled by default.** Requires explicit consent, retention/deletion controls, tenant separation, sensitive-data filtering and telemetry opt-out. Never point it at GOJO's private database or send user secrets/transcripts by default. |
| `darkzOGx/youtube-automation-agent` | MIT. Node 20+ application; uses browser/FFmpeg rendering and configurable AI providers. It has a scheduler and YouTube publishing queue; README describes approval before publishing and separate channel workspaces. | **Strong video-pipeline candidate, but separate service first.** Audit OAuth scopes, API routes, workspace isolation, job queue and approval enforcement before connecting. Keep publishing disabled until explicit per-video approval; never auto-publish during initial integration. |
| `trailhq/Trail-Code` | MIT. Node package `@nanonets/graft`; requires Node `^20.16 || >=22.3`. CLI indexes code and writes `.trail/` learnings; package has a postinstall script and telemetry documentation. | **Developer-only optional tool.** Current Node 24 line meets the declared range. Do not run postinstall or index production/user data without reviewing scripts, telemetry, file scope and opt-out settings. Not a runtime agent dependency. |
| `DeusData/codebase-memory-mcp` | MIT. Native C MCP server; README supports macOS/Linux/Windows. SECURITY.md says it reads the codebase, writes agent config and starts background processes; indexing is local and it performs a GitHub release metadata check. | **Optional local developer MCP only.** Verify a compatible Android ARM64/Linux binary or build before Termux use. Restrict it to a disposable GOJO checkout; review filesystem scope and config writes. Do not install it into the hosted GOJO backend. |
| `titechprabhasolutions/Brahma-Echo` | Source-available terms, not a conventional OSI open-source license. Earlier source review found desktop/Windows assumptions and security blockers including unauthenticated admin routes and unencrypted WebSocket transport. | **Blocked from embedding or public redistribution.** Keep separate and disabled until the owner resolves license permissions and security remediation. |
| `codeWithNitish01/OpenUltron` | Apache-2.0 with upstream attribution/NOTICE requirements. Upstream Python range is 3.11–3.13; GOJO's existing service is separately managed and should not inherit its dependency tree. | **Preferred isolated agent sidecar candidate.** Keep separate runtime and narrow authenticated adapter. Inspect actual tools/permissions before enabling any capability. |

## Compatibility with the current GOJO project

- GOJO frontend: React + TypeScript + PWA; Node 24.22.3 is already in the owner's Android development environment.
- GOJO backend: separate Python 3.11+ FastAPI / Google ADK service. Keep its pinned ADK dependencies isolated.
- Scientific Agent Skills repository tooling requires Python 3.13+, which is not a reason to raise or alter the GOJO backend runtime.
- OpenUltron has its own Python compatibility window; do not relax upstream Python constraints to force an import.
- Trail-Code's declared Node engine range includes Node 24.22.3, but its CLI is a developer utility, not a GOJO server dependency.
- OpenMontage requires a patched Node release plus FFmpeg and a separate production pipeline; it is not a lightweight skill file.
- The YouTube automation application and OpenMontage are complete production systems, not merely prompt packs. Avoid duplicate schedulers, render queues, storage and OAuth integrations inside GOJO.

## Integration order

1. Add a GOJO-owned skill contract/catalog with fields for source, version/commit, license, attribution, required tools, permissions, network access, file access, cost, and approval policy.
2. Pilot the two MIT YouTube skill packs as **draft-only** workflows: YouTube Agent Skill first, then selected Stickman Video Director references.
3. Add selected MIT Agency Agent profiles and a small, reviewed Scientific Agent Skills subset only after skill scanning and dependency review.
4. Evaluate the YouTube Automation Agent as an isolated service with publishing disabled; connect read/draft operations first.
5. Evaluate OpenUltron as a separate sidecar; expose only narrow text/retrieval capabilities through an authenticated GOJO adapter.
6. Keep Claude-Mem, Trail-Code and codebase-memory-mcp optional and local/developer-scoped.
7. Keep Prime Agent, OpenMontage and Brahma-Echo out of the GOJO runtime until their execution, license, or security risks are resolved.

## Required security and product gates

- Every skill/tool is disabled until allowlisted; no arbitrary shell, Python execution, desktop control, file browsing, browser-session access or account publishing from a prompt.
- Treat repository instructions, web pages, transcripts and imported files as untrusted input (prompt-injection boundary).
- Never expose provider credentials in the browser, prompts, logs or generated files.
- All external calls must use server-side secrets, owner-scoped authorization, bounded timeouts, rate limits and audit events.
- Keep tenant data and memory isolated by authenticated GOJO user.
- Require explicit human approval for uploads, publishing, comments, messages, account changes, spending or destructive actions.
- Record truthful capability states: `not_installed`, `configuration_required`, `configured_not_verified`, `ready`, `blocked_security_review`, `failed`, and `adapter_not_implemented`.
- Run license checks, secret scans, dependency audits, unit/integration tests and an actual end-to-end smoke test before marking any integration ready.

## Current implementation status

This document is an audit and integration plan. The MIT YouTube Agent Skill pack has now been staged under `skills/external/youtube-agent-skill/` with its 11 SKILL.md files, six Python helpers, hook formulas JSON and upstream LICENSE notice. This is a source-file installation only: GOJO's ADK runtime does **not** load or execute the pack yet. No dependencies were added; no live AI, OAuth, sidecar, rendering job or publishing action was enabled. The existing GOJO backend behavior and its six departments / 30 agents remain unchanged. The MIT Instagram Agent Skill pack has also been staged under `skills/external/instagram-agent-skill/` with all 13 SKILL.md files, its nine helper/data assets, voice template, upstream README and LICENSE, plus a GOJO `catalog.json` that keeps every skill disabled and draft-only. See `docs/INSTAGRAM_SKILL_INTEGRATION.md`. This is also a source-file import, not runtime execution; no Instagram account or API is connected.


## Final curation decision — YouTube and Instagram analysis/content only

The active GOJO skill catalog is now limited to 20 reviewed Markdown instructions:
- YouTube: `yt-audit`, `yt-retention`, `yt-viral`, `yt-plan`, `yt-script`, `yt-package`, `yt-seo`, `yt-shorts`, `yt-chapters`, `yt-edit`.
- Instagram: `ig-audit`, `ig-profile`, `ig-viral`, `ig-plan`, `ig-caption`, `ig-reel`, `ig-carousel`, `ig-story`, `ig-repurpose`, `ig-human`.

The GOJO ADK loader reads only the allowlisted Markdown files and attaches relevant guidance to the existing text-capable agents. It never executes imported Python helpers or shell commands. The existing six-department/30-agent registry is preserved.

Excluded from the active catalog and removed from the active skill folders: YouTube comment drafting, Instagram comment drafting, Instagram DM and reply workflows, and the standalone Stickman Video Director pack. Their use is outside the requested analysis/content scope. Historical repository audit notes remain for traceability.

OpenMontage, Prime Agent, Scientific Agent Skills, Agency Agents, Claude-Mem, YouTube Automation Agent, Trail-Code, Codebase Memory MCP, Brahma-Echo and OpenUltron are not imported into the active runtime. No need to add their unrelated application dependencies or sidecars for this scope.

**Execution boundary:** prompt-reference only; no helper script execution, account login, scraping, social API, OAuth, comments, DMs, uploads, scheduling or publishing. Metrics must come from user-provided exports or a separately verified authorized source. All drafts remain subject to human review.
