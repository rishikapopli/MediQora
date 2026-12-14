"""Saved, viewed and searched items. Encrypted, because they say something about a person."""

import time

from .errors import Problem
from .store import Store

KINDS = {"term": 200, "medicine": 200, "paper": 200, "viewed": 30, "search": 30}


def _check(kind: str) -> None:
    if kind not in KINDS:
        raise Problem(404, "Not found.")


def add(store: Store, user_id: int, kind: str, ref, title, note="") -> dict:
    _check(kind)
    if not all(isinstance(x, str) for x in (ref, title, note)) or not 0 < len(ref) <= 200 or not 0 < len(title) <= 300 or len(note) > 300:
        raise Problem(400, "That cannot be saved.")
    item = {"ref": ref, "title": title, "note": note}
    key = store.digest("library", kind, ref)
    with store.db() as db:
        db.execute("INSERT OR REPLACE INTO library VALUES (?, ?, ?, ?, ?)", (user_id, kind, key, time.time(), store.seal_json(item, f"library:{user_id}:{kind}:{key}")))
        db.execute(
            "DELETE FROM library WHERE user_id = ? AND kind = ? AND ref NOT IN (SELECT ref FROM library WHERE user_id = ? AND kind = ? ORDER BY at DESC LIMIT ?)",
            (user_id, kind, user_id, kind, KINDS[kind]),
        )
    return item


def items(store: Store, user_id: int, kind: str) -> list[dict]:
    _check(kind)
    with store.db() as db:
        rows = db.execute("SELECT ref, data FROM library WHERE user_id = ? AND kind = ? ORDER BY at DESC", (user_id, kind)).fetchall()
    return [store.open_json(r["data"], f"library:{user_id}:{kind}:{r['ref']}") for r in rows]


def remove(store: Store, user_id: int, kind: str, ref: str | None = None) -> None:
    _check(kind)
    with store.db() as db:
        if ref is None:
            db.execute("DELETE FROM library WHERE user_id = ? AND kind = ?", (user_id, kind))
        else:
            db.execute("DELETE FROM library WHERE user_id = ? AND kind = ? AND ref = ?", (user_id, kind, store.digest("library", kind, ref)))
