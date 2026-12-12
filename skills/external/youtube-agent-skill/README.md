# YouTube Agent Skill pack (GOJO AI staged copy)

Upstream: https://github.com/Jakeschincariol/youtube-agent-skill  
License: MIT; see the adjacent LICENSE file.  
Imported for GOJO AI on 2026-12-12.

This folder contains the upstream 11 YouTube workflow skill instructions and six small Python helper scripts. The helpers are intended to read user-supplied transcripts, CSV/JSON analytics exports and text inputs; they produce drafts/reports and do not upload videos.

**Runtime status: staged, not connected to GOJO's ADK runtime.** GOJO currently has no generic external-skill loader. These files are source assets only until a reviewed loader, tests, tenant-scoped file handling and UI approval flow are implemented.

Before any use:
- Treat all supplied text/transcripts as untrusted content.
- Run helpers only on files explicitly selected by the authenticated user, within a bounded workspace.
- Do not expose private analytics or channel information to other users.
- Hook scores are heuristics, not view predictions.
- No automatic YouTube/Instagram publishing is included in this pack.
- Preserve the upstream MIT license notice when redistributing.
