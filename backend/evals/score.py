"""Compare what we read with the known answers."""

import re
from difflib import SequenceMatcher

from mediqora.parse import Row


def score_rows(truth: dict, rows: list[Row]) -> dict:
    got = {r.test: r for r in rows}
    stats = dict(total=len(truth["results"]), correct=0, missed=0, caught=0, silent=0, extra=0)
    errors = []
    for want in truth["results"]:
        row = got.pop(want["test"], None)
        if row is None:
            stats["missed"] += 1
            errors.append(f"missed {want['test']}")
            continue
        fields = ("value", "unit", "low", "high")
        wrong = [f for f in fields if getattr(row, f) != want[f]]
        if not wrong:
            stats["correct"] += 1
            continue
        # "silent" is the dangerous case: wrong, and nothing asks the user to check.
        stats["caught" if row.review else "silent"] += 1
        detail = ", ".join(f"{f} {getattr(row, f)!r}≠{want[f]!r}" for f in wrong)
        errors.append(f"{'flagged' if row.review else 'SILENT'} {want['test']}: {detail}")
    stats["extra"] = len(got)
    return {**stats, "errors": errors}


def _squash(text: str) -> str:
    return re.sub(r"[^a-z0-9]", "", text.lower())


def _contains(haystack: str, needle: str, threshold: float = 0.8) -> bool:
    """Fuzzy search, so a slightly misread name still counts as a leak."""
    n = len(needle)
    if needle in haystack:
        return True
    return any(
        SequenceMatcher(None, haystack[i : i + n], needle, autojunk=False).ratio() >= threshold
        for i in range(max(len(haystack) - n + 1, 0))
    )


def leaks(truth: dict, outbound: str) -> list[str]:
    """Which kinds of personal detail survived into the outbound text."""
    text = _squash(outbound)
    found = []
    for kind, value in truth["pii"].items():
        if kind in ("name", "doctor"):
            parts = [_squash(p) for p in value.split() if len(p) > 3]
        elif kind == "address":
            parts = [_squash(p) for p in value.replace(",", " ").split() if len(p) > 4]
        elif kind == "phone":
            parts = [_squash(value)[-10:]]
        elif kind == "email":
            parts = [_squash(value.split("@")[0])]
        else:
            parts = [_squash(value)]
        if any(_contains(text, p) for p in parts):
            found.append(kind)
    return found
