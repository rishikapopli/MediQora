"""Settings from the environment or backend/.env (which is never committed)."""

import os
from pathlib import Path


def parse_value(raw: str) -> str:
    """A value as written in .env: "quoted" keeps its spaces and any #; an unquoted one ends at ' #' (a comment)."""
    raw = raw.strip()
    if raw[:1] in ("'", '"'):
        end = raw.find(raw[0], 1)
        return raw[1:end] if end != -1 else raw[1:]
    return raw.split(" #", 1)[0].strip()


def load_env(path: Path = Path(__file__).parent.parent / ".env") -> None:
    if not path.is_file():
        return
    for line in path.read_text().splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), parse_value(value))
