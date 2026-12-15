# GOJO AI completion roadmap

## Current milestone
- [ ] Reproduce and fix valid-password sign-in; test errors, session persistence, protected navigation and refresh.
- [x] Add isolated Python ADK service, six-department/30-agent registry, custom supervisor, typed API, health and secure configuration documentation.
- [ ] Test auth routing, registry, approval blocking and Python health; report deployment/credential blockers.

- [ ] Fix and regress-test password sign-in, safe return navigation, session restoration, sign-out, and recovery callbacks.
- [ ] Exercise real authenticated desktop/mobile navigation and approval blocking with an approved temporary account.
- [ ] Explain supported Git sync setup for the requested existing repository without claiming a connection or push.

- [x] Complete Creation, Studio, Publishing, System, and agent-detail navigation with responsive empty states.
- [x] Verify six departments and exactly 30 consistently named agents per existing workspace.
- [ ] Audit every route and exercise the signed-in research-to-scheduling workflow on desktop and Android layouts.
- [ ] Add GitHub Agent task intake, repository selection, demo review/refactoring, quality gates, and secure optional connection guidance.
- [ ] Verify authentication, installable PWA/offline fallback, and server/client/database publishing gates.
- [ ] Run route, TypeScript, build, and focused safety tests; fix real failures.
- [ ] Report changed features, checks, owner setup steps, and remaining integration blockers.

## Master data baseline (2026-12-15)
- [x] Add `docs/GOJO_AI_MASTER_DATA.md` with source-grounded repository inventory, canonical 30-agent registry, reference-video concepts, API inventory, security requirements, and phased implementation contract.
- [x] Clearly document that the current Video Studio is Pixabay + Piper + FFmpeg stock-footage rendering, not text-to-video.
- [x] Clearly document that official YouTube/Instagram publishing adapters and live analytics are not yet implemented or verified.

## Next build order
1. Verify sign-in and owner-scoped Supabase access.
2. Deploy and verify the Python ADK service, then connect it through an authenticated HTTPS bridge.
3. Implement real research/source adapters and durable job tracking.
4. Select and integrate a real video-generation provider; keep stock-footage rendering as a separately labeled mode.
5. Implement official YouTube and Instagram OAuth/publishing behind per-render human approval.
6. Add verified analytics, Android device tests, and production acceptance checks.
