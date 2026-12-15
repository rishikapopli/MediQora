"""How much the server was used in the last 24 hours: python -m mediqora.usage

Counts only. It never prints a name, number or any report content. Use it to watch
AI and source lookups against their limits and costs. Older counts are dropped automatically.
"""

import os
import time
from pathlib import Path

from .store import Store

LABELS = {"ai": "AI requests", "upload": "Document uploads", "sources": "Public source lookups", "hour": "Sign-in codes requested", "verify": "Code checks"}


def summary(store: Store, now: float | None = None) -> dict[str, int]:
    since = (now or time.time()) - 86400
    out = dict.fromkeys(LABELS.values(), 0)
    with store.db() as db:
        for row in db.execute("SELECT bucket FROM hits WHERE at > ?", (since,)):
            name = LABELS.get(row["bucket"].split(":", 1)[0])
            if name:
                out[name] += 1
    return out


if __name__ == "__main__":
    store = Store(Path(os.environ.get("MEDIQORA_DATA", Path(__file__).parent.parent / "var")))
    for name, count in summary(store).items():
        print(f"{name:26} {count}")
