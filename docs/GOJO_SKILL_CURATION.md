# GOJO AI — curated YouTube and Instagram skills

## Scope
Only analysis, research, planning and content-draft workflows for YouTube and Instagram are active.

## Active skills
- YouTube (10): audit, retention, viral research, plan, script, packaging, SEO, Shorts, chapters and editing guidance.
- Instagram (10): audit, profile, viral research, plan, caption, Reel, carousel, Story, repurposing and writing-quality review.

## Loader
`backend/gojo_adk/skills.py` validates `skills/catalog.json`, checks each Markdown path stays under `skills/external/`, rejects non-Markdown files and oversized inputs, and loads only entries explicitly allowlisted for a specific existing agent. No directory auto-discovery or script execution occurs.

The existing Google ADK builder appends the mapped skill instructions to relevant text-capable agents. The imported skill text is treated as untrusted reference material. A mandatory boundary forbids shell/Python execution, local file reads, browser/account access, scraping, social API use, messaging, publishing, scheduling, uploads and spending.

## Removed from active scope
- `yt-comment`, `ig-comment`, `ig-dm`, `ig-reply`: messaging/engagement workflows not needed for the requested scope.
- `stickman-video-director`: separate animation director outside the analysis/YouTube/Instagram skill scope.
- Other reviewed repositories remain audit-only; no unnecessary dependencies or sidecars were installed.

## Honest capability status
The loader is integrated into the ADK agent construction path, but no live YouTube or Instagram account connection, analytics API, browser automation, publishing adapter or media renderer is enabled. Analysis needs supplied analytics exports or a verified authorized data source. Heuristic scores are not guaranteed performance predictions.
