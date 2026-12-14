"""Reference content served to the app: glossary and medicines. Needs a clinician's review."""

import json
from functools import lru_cache
from pathlib import Path

DATA = Path(__file__).parent / "data"


@lru_cache(maxsize=None)
def _load(name: str):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def glossary() -> list[dict]:
    return _load("glossary.json")


def medicines() -> list[dict]:
    return _load("medicines.json")
