import json
import re
from pathlib import Path
from typing import Any

PROJECT_ROOT = Path(__file__).resolve().parents[2]
CATALOG_PATH = PROJECT_ROOT / "skills" / "catalog.json"
SKILL_ROOT = (PROJECT_ROOT / "skills" / "external").resolve()
_ID = re.compile(r"^[a-z0-9-]{2,64}$")
_MAX_SKILL_CHARS = 30000


def load_skill_catalog() -> tuple[dict[str, Any], ...]:
    """Load only the reviewed, explicit allowlist; never discover or execute files."""
    data = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    if data.get("schema_version") != 1 or data.get("execution_policy", {}).get("mode") != "instruction_only":
        raise ValueError("Unsupported GOJO skill catalog or execution policy")
    entries = data.get("skills")
    if not isinstance(entries, list):
        raise ValueError("Skill catalog must contain a skills list")
    seen: set[str] = set()
    validated = []
    for item in entries:
        skill_id = item.get("id", "")
        if not _ID.fullmatch(skill_id) or skill_id in seen:
            raise ValueError("Invalid or duplicate skill id")
        seen.add(skill_id)
        if item.get("enabled") is not True or item.get("execution") != "prompt_reference_only":
            raise ValueError(f"Skill is not explicitly enabled for prompt-only use: {skill_id}")
        path = (PROJECT_ROOT / item.get("path", "")).resolve()
        try:
            path.relative_to(SKILL_ROOT)
        except ValueError as exc:
            raise ValueError(f"Skill path escapes the reviewed skill directory: {skill_id}") from exc
        if path.suffix.lower() != ".md" or not path.is_file():
            raise ValueError(f"Skill instruction file is missing or invalid: {skill_id}")
        if path.stat().st_size > _MAX_SKILL_CHARS:
            raise ValueError(f"Skill instruction file exceeds size limit: {skill_id}")
        validated.append(item)
    return tuple(validated)


def load_skill_references(agent_slug: str) -> str:
    """Return curated Markdown references for one agent; imported scripts are never run."""
    selected = [item for item in load_skill_catalog() if agent_slug in item.get("agent_slugs", [])]
    sections = []
    for item in selected:
        path = (PROJECT_ROOT / item["path"]).resolve()
        content = path.read_text(encoding="utf-8")
        sections.append(f"### {item['id']} ({item['platform']} / {item['category']})\n{content}")
    return "\n\n".join(sections)
