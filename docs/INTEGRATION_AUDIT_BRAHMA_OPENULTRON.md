# GOJO AI Full Integration — Compatibility & License Audit

Date: 2026-12-12
Target: `sohailkhan639207-ui/GOJO-AI`
Scope: Brahma Echo and OpenUltron as optional integrations. This document records a pre-implementation audit; it does not claim that either project is connected or running inside GOJO.

## Executive decision

Use a **modular sidecar architecture**, not a source-code merge.

- Keep GOJO's React/TypeScript dashboard, Android PWA, Supabase ownership model, six departments / 30-agent registry, and Google ADK service as the system of record.
- Integrate OpenUltron through a separately pinned Python sidecar and a narrow authenticated adapter. Preserve its Apache-2.0 notices and upstream attribution.
- Treat Brahma Echo as an optional, separately installed Windows companion. GOJO may communicate with a hardened, explicitly enabled companion API only after its gateway security issues are fixed. Do not copy or publicly redistribute Brahma source.
- No provider credentials, OAuth tokens, browser cookies, screen captures, clipboard contents, or personal files may be moved into the browser or sent to models by default.
- No autonomous self-patching, unrestricted desktop control, destructive file operations, public posting, or external side effects are enabled by this integration milestone.

## Repository and license findings

### Brahma Echo

Repository: https://github.com/titechprabhasolutions/Brahma-Echo

The repository's actual `LICENSE` is **Brahma Source-Available License 1.0**, and expressly says it is not an OSI open-source license. It permits private deployment and personal/educational/internal-business use, and permits private modification. It restricts public redistribution of modified versions under another name, rebranding, removal of Brahma branding/notices, and claims of authorship or endorsement. Therefore:

1. Do not copy Brahma source files into the public GOJO repository.
2. Do not rename or rebrand Brahma as GOJO code.
3. Keep any permitted private deployment separate and retain its original notices/branding.
4. For any public redistribution, derivative distribution, or broader product bundling, obtain written permission from the copyright holder first.
5. Prefer a separately installed companion and a documented protocol boundary; this is an architecture recommendation, not a legal opinion.

README platform claim: Windows 10/11 desktop application. The requirements list includes Windows-oriented packages such as PyQt6, pywinauto, comtypes, pycaw, pyautogui and sounddevice, alongside browser, document and AI packages. It is not a drop-in Android service.

**Security blockers identified in the repository's SECURITY.md:**

- Brahma Connect defaults to binding on `0.0.0.0:8765`.
- The WebSocket gateway has no built-in TLS by default.
- Gateway administrative REST endpoints are documented as lacking API authentication.
- Local provider keys are stored as plaintext JSON in `config/api_keys.json`.
- The documented device-pairing approval and hashed device secret are useful controls, but do not remedy the unauthenticated admin endpoints or plaintext LAN transport.

**GOJO decision:** Brahma Connect must remain disabled and unreachable from the network until those blockers are resolved and independently tested. Do not bridge the existing gateway to the internet or expose it through GOJO. Do not enable self-healing/self-patching against GOJO or its repository. Screen, clipboard, files, process control, email and device actions require explicit per-capability opt-in, narrow allowlists, audit logs and a confirmation step; destructive actions stay excluded.

### OpenUltron

Repository: https://github.com/codeWithNitish01/OpenUltron

The repository declares **Apache License 2.0** and includes a `NOTICE` identifying OpenUltron as a derivative of OpenJarvis and retaining upstream author credits. Apache-2.0 permits reuse and modification subject to its terms. If any source is vendored or redistributed:

- Include the Apache-2.0 license text.
- Preserve applicable copyright, patent, trademark and attribution notices.
- Include the upstream `NOTICE` content where applicable.
- Mark modified files clearly.
- Do not imply endorsement by OpenUltron, OpenJarvis or Stanford.

OpenUltron describes local-first inference, model/engine routing, agents, tools, memory, traces/learning, voice, and an HTTP API. Its README lists Python 3.11–3.13. The current `pyproject.toml` is the install authority and sets `requires-python = ">=3.11,<3.14"`. Its optional extras span voice, browser automation, local model engines, memory/vector stores, messaging channels and desktop integration.

**Compatibility decision:** do not add the entire OpenUltron dependency tree to `backend/requirements.txt`. Run it as an isolated sidecar in its own virtual environment/container with Python 3.11–3.13. GOJO's existing backend remains independently deployable. The user's reported Android Termux Python 3.14 environment cannot run the current OpenUltron package as declared; use a supported separate runtime/host for the sidecar rather than weakening its Python constraint or attempting an unsafe forced install. Desktop wake-word/OS-control features are not assumed to work inside Android PWA.

OpenUltron's own `SECURITY-ASSESSMENT.md` reports local-first defaults, secret redaction, localhost binding and approval gates. This is a project-authored assessment, not an independent security certification. GOJO must still review every tool, dependency, network call and side effect before enabling an adapter.

## GOJO baseline inspected

Current GOJO repository: https://github.com/sohailkhan639207-ui/GOJO-AI

- Default branch at audit time: `main`.
- Existing backend: separate Python 3.11+ FastAPI / Google ADK service.
- Backend dependencies currently include Google ADK 2.16.0, FastAPI, Uvicorn, httpx and pydantic-settings.
- Existing auth uses the caller's bearer token and owner-scoped data access.
- Existing model calls are explicitly disabled unless configured.
- The current agent registry is six departments / 30 agents.
- Existing publishing gate is fail-closed; no publishing adapter is supplied by this integration.
- No database migration is needed for the first adapter milestone.

Do not replace the GOJO supervisor, weaken auth/RLS, alter the existing 30-agent registry, or bypass the existing human approval flow.

## Target architecture

```
GOJO Android PWA / Web Dashboard
          |
          | authenticated GOJO bearer; no provider secrets in browser
          v
GOJO FastAPI + Google ADK (existing owner/auth boundary)
          |
          | narrow, allowlisted adapter client
          +-------------------------------+
          |                               |
          v                               v
OpenUltron sidecar                 Brahma Windows companion
Python 3.11–3.13                  separate private installation
isolated dependencies             disabled until security remediation
loopback/private HTTPS             no public gateway exposure
          |                               |
          +---------- result -------------+
          |
          v
GOJO audit events + human review / approval
```

All adapters default to `disabled`. Health states must distinguish `not_installed`, `configuration_required`, `configured_not_verified`, `ready`, `blocked_security_review`, `failed` and `adapter_not_implemented`. A credential or URL being present is never proof of a live connection.

## Integration phases and acceptance criteria

### Phase 0 — audit (this branch)

- Record license and platform constraints.
- Record dependency/runtime conflicts.
- Record security blockers and exclusions.
- Keep `main` unchanged.

### Phase 1 — OpenUltron isolated adapter

- Add a small GOJO adapter interface; no direct import of OpenUltron modules into the ADK process.
- Run the sidecar in a separate Python 3.11–3.13 environment.
- Bind locally by default; if remote hosting is needed, require HTTPS, service authentication, origin/host restrictions, request limits and explicit owner configuration.
- Allow only selected non-destructive text/voice and retrieval operations after code review.
- Require GOJO user authentication and owner scoping before invoking the sidecar.
- Keep memory namespaces per GOJO owner; never share a global memory store.
- No arbitrary tool execution, shell, unrestricted file access, desktop power controls, email sending or social publishing.
- Validate returned content and attach provider/model/source metadata where available.

Acceptance: isolated sidecar health check, authenticated request, owner-isolation test, timeout/rate-limit test, secret-redaction test, tool allowlist test, and a clean failure when the sidecar is absent.

### Phase 2 — Brahma companion (blocked pending remediation)

- Do not vendor Brahma source into GOJO.
- First require a hardened companion API with authentication on every route, TLS for remote traffic, loopback-only default binding, pairing/revocation, replay protection and an explicit capability allowlist.
- Remove or securely replace plaintext key storage before any GOJO connection.
- Disable self-patching and unrestricted system/file/browser actions.
- Require user confirmation for every action that changes external or local state.
- Make the Windows-only companion optional; Android users must not see it as available unless a supported companion is actually paired and verified.

Acceptance: independent security review, authenticated endpoint tests, TLS validation, network exposure scan, device revocation tests, least-privilege capability tests and audit-log verification.

### Phase 3 — dashboard and agent integration

- Add separate status cards for each integration and each capability.
- Never label a module connected until a real authenticated health check passes.
- Preserve GOJO's six departments / 30 agents; expose these as tools/adapters to selected agents, not as a duplicate registry.
- Keep approval, publishing, scheduling and account connections in GOJO's existing owner-scoped workflow.
- Add Android browser voice only through explicit browser permission and a real supported speech adapter; do not imply desktop wake-word support on Android.

### Phase 4 — release gates

Run backend unit/integration tests, frontend lint/type-check/build, dependency audit, secret scan, tenant-isolation tests, adapter failure tests and Android PWA checks. Do not merge until all required checks pass and security blockers are closed.

## Current status

- [x] GOJO main branch and backend baseline inspected.
- [x] Brahma license and documented security model inspected.
- [x] OpenUltron license, notice, runtime constraint and security assessment inspected.
- [x] Integration architecture and fail-closed gates documented.
- [ ] OpenUltron adapter implemented and tested.
- [ ] Brahma security blockers remediated and companion independently reviewed.
- [ ] Frontend status UI connected.
- [ ] Production deployment and live verification.

**This audit commit does not install, deploy, start, or connect either external project. No secrets were read or changed.**
