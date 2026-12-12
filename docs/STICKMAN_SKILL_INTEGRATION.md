# Stickman Video Director — GOJO integration note

- Upstream: https://github.com/kaomei/stickman-video-director
- Upstream license: MIT; license notice included.
- Imported to `skills/external/stickman-video-director/`: source SKILL.md, OpenAI agent metadata, and license.
- The original skill references 101 supporting text guides and a large media library. Those references and media assets were not copied; their upstream location is recorded in the skill README.
- The upstream skill tree includes 1,524 media files totaling approximately 745 MB. Audio/music assets may have individual attribution or license requirements; do not use them without checking the per-asset records.
- Runtime status: staged only, not loaded into Google ADK. No scripts executed, no dependencies installed, no provider/API connected, no renderer tested, and no publishing enabled.
- Safe next stage: implement a curated GOJO skill registry and isolated render-worker contract; keep planning-only until a real renderer/provider is tested and each external action is approved.
