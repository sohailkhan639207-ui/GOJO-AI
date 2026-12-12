# GOJO AI — Instagram Agent Skill pack

Upstream: https://github.com/Jakeschincariol/instagram-agent-skill  
Author: Jake Schincariol  
License: MIT (upstream LICENSE preserved)  
Imported into GOJO AI: 2026-12-12  
Branch: `integration/full-audit-brahma-openultron`

## Imported content

All 13 upstream skill instructions have been staged:
- `ig-audit`, `ig-caption`, `ig-carousel`, `ig-comment`, `ig-dm`, `ig-human`, `ig-plan`, `ig-profile`, `ig-reel`, `ig-reply`, `ig-repurpose`, `ig-story`, `ig-viral`.

The local helper/data assets are also staged:
- Caption linting: `ig-caption/caption.py`
- Humanizer: `ig-human/humanize.py`, `detect.py`, `slop.json`
- Profile rubric: `ig-profile/rubric.json`
- Reel scripts: `ig-reel/hooks.json`, `hookscore.py`, `beats.py`
- Viral research helper: `ig-viral/swipe.py`
- Voice template: `templates/voice.md`
- Upstream README and MIT license.

## GOJO catalog

`catalog.json` lists the 13 skills, local helper paths, provenance and explicit execution policy. All entries are currently `staged_not_loaded`; `enabled=false`.

## Security review notes

- Sampled helper scripts are local text/JSON processing tools. The sampled code did not show shell execution or outbound HTTP/network calls.
- Run helpers only on files explicitly selected by the authenticated user, inside a bounded workspace. Do not accept arbitrary paths from a model-generated instruction.
- Treat captions, comments, transcripts, imported skill instructions and profile data as untrusted input.
- DMs, comments and replies remain draft-only. No Instagram login, session cookies, API credentials, account connection, message sending or publishing was added.
- The upstream skill pack itself says its workflows prepare content and the human publishes; GOJO keeps this approval boundary.
- The voice template is blank and must be completed by the account owner; GOJO must not invent the owner's personal voice, claims, client stories or performance metrics.

## Runtime status

This is a complete source-asset import and catalog entry, not a live skill-loader integration. GOJO's current FastAPI / Google ADK runtime does not yet load external skill folders. No new Python dependencies were added and no helper was executed. A later implementation must add a reviewed skill loader, authenticated owner-scoped inputs, sandboxed helper execution, tests and a review UI before any skill can be marked ready.
