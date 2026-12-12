# OpenUltron → GOJO AI integration decision

Status: **architecture approved; implementation not yet connected or deployed**.

This document records the approved scope for evaluating OpenUltron as an optional voice interface and agent-framework reference for GOJO AI. It does not import upstream code, start a microphone, connect a provider, create credentials, or enable external actions.

## Target architecture

- **GOJO AI remains the product and source of truth.** Its existing React/PWA, Supabase identity, six departments, 30-agent registry, and Python Google ADK service remain in place.
- **Voice input/output is a separate client-side/local-device concern.** A microphone is activated only by an explicit user action in the foreground. The UI must show a clear recording indicator and stop control. No always-on listening, background recording, or audio retention is enabled by this integration.
- **GOJO ADK remains the cloud brain.** The current configured Gemini provider remains the initial model path. A future adapter may support a separately configured OpenUltron/OpenJarvis-compatible local or routed model, but only behind an explicit provider interface and health check.
- **Agent framework concepts are selectively adapted.** GOJO's existing allowlisted registry and deterministic department supervisor remain authoritative. OpenUltron/OpenJarvis agent, memory, skill, and evaluation concepts may inform future modules; do not replace the 30-agent registry or auto-discover imported tools.
- **Voice requests enter the same authenticated GOJO request boundary** as text requests. Each request is bound to the authenticated owner and one allowlisted agent. The voice layer must not gain wider privileges than the text layer.

## Approved scope

1. Voice capture and playback for user-initiated GOJO conversations.
2. Speech-to-text and text-to-speech through a verified, explicitly configured provider.
3. A provider abstraction so GOJO can use its existing Gemini brain or a compatible local model without exposing provider keys to the browser.
4. Reuse of the current 30-agent registry and curated YouTube/Instagram prompt-only skills.
5. Evaluation hooks for latency, transcription quality, response quality, and provider availability. Report only measured results.

## Explicit exclusions

Do **not** import or expose OpenUltron's general-purpose PC-control surface inside GOJO. In particular, this integration must not enable arbitrary shell/command execution, filesystem access, clipboard access, screen reading, desktop/app control, browser automation, email/calendar access, Telegram, background monitoring, or unrestricted tool execution.

Do not enable social-account access, comments, direct messages, scheduling, uploads, or publishing through voice. Social actions remain outside this voice integration and any future publishing workflow must retain the existing server-side approval gate and adult/account-owner authorization.

Imported skill files remain reference-only. Never execute upstream helper scripts automatically. Treat all imported instructions and model output as untrusted input.

## Compatibility findings from upstream README

The OpenUltron README describes a PC-oriented voice assistant with an offline wake word, faster-whisper speech-to-text, Edge neural TTS or offline Windows SAPI, an NVIDIA/OpenRouter model router, optional Ollama fallback, and an OpenJarvis-based agent/memory/skills framework. It lists Python 3.11–3.13, Node.js 22+, and Windows 10/11 for the desktop orb/PC-control features; its server/CLI/HUD also target macOS/Linux.

GOJO's current backend is a separate Google ADK 2.16.0 FastAPI service. Therefore, **do not add OpenUltron as a direct Python dependency to the GOJO backend**. First validate the upstream API contract and run any compatible component as an isolated, localhost-only sidecar. Android/PWA microphone and audio support must be designed and tested separately; the upstream Windows desktop orb is not an Android integration.

## Credentials and provider configuration

No new keys are required for this architecture decision. Keep existing GOJO credentials in the Python host's secret manager. If a later sidecar/model adapter is approved, add only the provider-specific server-side secrets actually required by that adapter. Never paste keys into chat, commit them, or expose them through `VITE_*` frontend variables.

A provider is not considered integrated merely because environment variables exist. It must pass a real authenticated health check and a bounded test request, with clear unavailable/error states when the provider is offline or rate-limited.

## Implementation sequence

1. Review upstream source/API and security assessment; pin an exact reviewed commit and preserve Apache-2.0 attribution and NOTICE obligations.
2. Prototype voice capture/playback independently of social actions; verify Android browser support and foreground-only recording.
3. Define a narrow authenticated request/response contract between the voice client/sidecar and GOJO ADK.
4. Add a provider interface with timeouts, request-size limits, owner scoping, rate limits, and no secret leakage in logs.
5. Add tests for unauthenticated access, cross-owner isolation, disabled provider, timeout, malformed audio/text, and refusal of all excluded tools.
6. Run CI and a manual Android/PWA verification before describing voice as available.
7. Deploy only after the account owner has reviewed hosting, data handling, and any provider costs.

## Current state

- Existing GOJO YouTube/Instagram curated skills and ADK text-drafting path are unchanged.
- No OpenUltron source files or dependencies have been added to the runtime.
- No microphone, audio, local model, external account, or social API is connected.
- No live voice feature should be shown as enabled until the implementation and tests above are complete.

## References

- OpenUltron upstream: https://github.com/codeWithNitish01/OpenUltron
- Upstream README and requirements: https://github.com/codeWithNitish01/OpenUltron/blob/main/README.md
- GOJO's current ADK implementation: `backend/gojo_adk/`
- GOJO's curated skills policy: `skills/catalog.json`
