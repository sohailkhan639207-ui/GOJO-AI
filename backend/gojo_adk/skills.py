import json
from pathlib import Path

_SKILLS_DIR = Path(__file__).with_name("skills")


def load_skill_instructions(agent_slug: str) -> str:
    """Load reviewed, local-only skill guidance for one allowlisted GOJO agent.

    This loader reads Markdown instructions only. It does not execute repository
    code, install third-party packages, start MCP servers, or grant external tools.
    """
    manifest_path = _SKILLS_DIR / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    sections: list[str] = []
    root = _SKILLS_DIR.resolve()
    for skill in manifest.get("skills", []):
        if agent_slug not in skill.get("agents", []):
            continue
        relative = Path(skill["file"])
        if relative.is_absolute() or ".." in relative.parts:
            raise ValueError("Skill file path must stay inside the skills directory")
        path = (_SKILLS_DIR / relative).resolve()
        if path.parent != root or not path.is_file():
            raise ValueError("Skill file must be a direct, existing child of skills directory")
        body = path.read_text(encoding="utf-8").strip()
        if body:
            sections.append(f"### {skill['name']}\n{body}")
    return "\n\n".join(sections)
