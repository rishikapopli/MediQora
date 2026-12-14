"""Two ways of protecting personal details before text leaves the server.

redact():  remove what looks personal and keep the rest (a blocklist).
payload(): rebuild only recognised result rows, age and sex (an allowlist).

payload() is the one meant for an external AI. No original line is copied into it.
"""

import json
import re
from dataclasses import asdict

from .parse import parse

PATTERNS = (
    ("EMAIL", re.compile(r"[\w.+-]+\s*@\s*[\w-]+(?:\.[\w-]+)+")),
    ("ID", re.compile(r"\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b")),  # Aadhaar shape
    ("ID", re.compile(r"\b\d{2}-\d{4}-\d{4}-\d{4}\b")),  # ABHA shape
    ("PHONE", re.compile(r"(?:\+?91[\s-]?)?\b\d{5}[\s-]?\d{5}\b")),
    ("ID", re.compile(r"\b(?=[A-Z0-9/-]*\d)[A-Z]{2,}[A-Z0-9/-]{4,}\b")),
)

# A labelled field: hide everything after the label up to a wide gap.
LABELLED = re.compile(
    r"(?i)\b(patient\s*name|name|ref(?:erred|\.)?\s*by(?:\s*dr)?|doctor|pathologist|"
    r"address|phone|mobile|contact|e-?mail|patient\s*id|lab\s*(?:id|no)|uhid|"
    r"sample\s*id|barcode|aadhaar|abha(?:\s*(?:no|id))?|dob|date\s*of\s*birth)"
    r"(\s*[.:\-]+\s*)(.*?)(?=\s{3,}|\||$)"
)
# "S/O", "W/O" and the like are followed by a relative's name.
RELATION = re.compile(r"(?i)\b([SWDCH]\s*/\s*O)\b(\s*[.:\-]*\s*)(.*?)(?=\s{3,}|\||,|$)")
TITLED_NAME = re.compile(r"\b(?:Mr|Mrs|Ms|Dr|Shri|Smt)\.?\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*")


def redact(text: str, account_name: str) -> str:
    out = []
    for line in text.splitlines():
        line = LABELLED.sub(lambda m: f"{m[1]}{m[2]}[REMOVED]", line)
        line = RELATION.sub(lambda m: f"{m[1]}{m[2]}[NAME]", line)
        line = TITLED_NAME.sub("[NAME]", line)
        for label, pattern in PATTERNS:
            line = pattern.sub(f"[{label}]", line)
        for part in account_name.split():
            if len(part) > 2:
                line = re.sub(rf"(?i)\b{re.escape(part)}\b", "[NAME]", line)
        out.append(line)
    return "\n".join(out)


def payload(text: str) -> str:
    """JSON holding only values from our own vocabulary and numbers from result rows."""
    age = re.search(r"(?i)\bage\b[^\d\n]{0,12}(\d{1,3})\b", text)
    sex = re.search(r"(?i)\b(female|male)\b", text)
    # Indian reports often print "Age/Sex: 45 Yrs / F".
    short = re.search(r"(?i)\b(\d{1,3})\s*(?:y|yr|yrs|years)?\.?\s*/\s*([mf])\b", text)
    results = [{k: v for k, v in asdict(r).items() if k != "review"} for r in parse(text)]
    return json.dumps(
        {
            "age": int(age[1]) if age else int(short[1]) if short else None,
            "sex": sex[1].lower() if sex else {"m": "male", "f": "female"}[short[2].lower()] if short else None,
            "results": results,
        },
        ensure_ascii=False,
    )
