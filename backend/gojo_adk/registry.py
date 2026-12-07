import json
from pathlib import Path
from .contracts import DepartmentDefinition


def load_registry() -> tuple[DepartmentDefinition, ...]:
    """Read static definitions only; never creates or alters frontend database rows."""
    data = json.loads(Path(__file__).with_name("registry.json").read_text())
    departments = tuple(DepartmentDefinition.model_validate(row) for row in data)
    agents = [agent for department in departments for agent in department.agents]
    if len(departments) != 6 or len(agents) != 30 or any(len(d.agents) != 5 for d in departments):
        raise ValueError("GOJO AI requires six departments with five agents each")
    if len({agent.slug for agent in agents}) != 30:
        raise ValueError("Agent slugs must be unique")
    return departments