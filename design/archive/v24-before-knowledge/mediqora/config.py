"""Settings from the environment or backend/.env (which is never committed)."""

import os
from pathlib import Path


def load_env(path: Path = Path(__file__).parent.parent / ".env") -> None:
    if not path.is_file():
        return
    for line in path.read_text().splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), value.strip().strip("\"'"))
