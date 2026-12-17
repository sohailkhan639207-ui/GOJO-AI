from pathlib import Path

import pytest

from gojo_adk.skills import load_skill_instructions


def test_relevant_agent_receives_curated_skill_guidance():
    text = load_skill_instructions("script-writer")
    assert "OpenMontage-inspired video planning" in text
    assert "YouTube Automation Agent-inspired production workflow" in text
    assert "human" in text.lower()


def test_science_agent_receives_evidence_workflow():
    text = load_skill_instructions("fact-checker")
    assert "reproducible evidence workflow" in text
    assert "Never invent citations" in text


def test_voice_workflow_is_available_to_existing_agents():
    text = load_skill_instructions("style-learner")
    assert "OpenUltron-inspired local-first voice assistant workflow" in text
    assert "Do not continuously record" in text


def test_unmapped_agent_receives_no_external_skill():
    assert load_skill_instructions("not-a-real-agent") == ""


def test_manifest_paths_cannot_escape_skill_directory(tmp_path, monkeypatch):
    import gojo_adk.skills as skills_module

    skills_dir = tmp_path / "skills"
    skills_dir.mkdir()
    (skills_dir / "manifest.json").write_text(
        '{"skills":[{"name":"bad","file":"../outside.md","agents":["x"]}]}',
        encoding="utf-8",
    )
    monkeypatch.setattr(skills_module, "_SKILLS_DIR", skills_dir)
    with pytest.raises(ValueError):
        load_skill_instructions("x")


def test_skill_pack_is_instruction_only_and_does_not_claim_integrations():
    root = Path(__file__).parents[1] / "gojo_adk" / "skills"
    manifest = (root / "manifest.json").read_text(encoding="utf-8")
    assert '"mode": "reviewed_markdown_guidance_only"' in manifest
    assert len(list(root.glob("*.md"))) == 9
