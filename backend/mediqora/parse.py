"""Turn report text into result rows. Plain rules, no AI."""

import re
from dataclasses import dataclass, field
from difflib import SequenceMatcher

from .catalog import LIMITS, TESTS, UNITS

NUMBER = r"\d+(?:,\d{2,3})*(?:\.\d+)?"
RANGE = re.compile(
    rf"(?:(?<![^\s(\[|:*])({NUMBER})\s*[-–—一=~]{{1,2}}\s*({NUMBER}))|(?:([<>])\s*({NUMBER}))"
)
# How Indian laboratories often write an upper or lower limit in words.
WORDED = ((re.compile(r"(?i)\b(?:up\s*to|less\s+than|below)\b\s*:?"), "<"), (re.compile(r"(?i)\b(?:more\s+than|greater\s+than|above)\b\s*:?"), ">"))
VALUE = re.compile(rf"(?<![\w.]){NUMBER}(?![\w.])")


@dataclass
class Row:
    test: str
    value: float
    unit: str | None
    low: float | None
    high: float | None
    review: list[str] = field(default_factory=list)  # why a person must check it


def _number(text: str) -> float:
    return float(text.replace(",", ""))


def _squash(text: str) -> str:
    return re.sub(r"[^a-z0-9%/]", "", text.lower())


def _unit_key(text: str) -> str:
    # OCR reads µ as u, p or y, and often confuses l/I/1.
    key = _squash(text.replace("µ", "u").replace("μ", "u"))
    return key.replace("1", "l").replace("i", "l")


UNIT_KEYS = {_unit_key(u): u for u in UNITS if u != "%"}
for _u in ("µIU/mL", "µg/dL"):
    for _wrong in ("p", "y"):
        UNIT_KEYS[_unit_key(_u.replace("µ", _wrong))] = _u

# Other ways the same unit is printed on Indian reports.
for _unit, _ways in {
    "g/dL": ("gm/dl", "gm%", "g%", "gms/dl", "gms%", "gms"),
    "mg/dL": ("mg%", "mgs/dl"),
    "U/L": ("iu/l",),
    "lakh/cumm": ("lakhs/cumm", "lac/cumm", "lacs/cumm", "lakh/cmm", "lakhs/cmm"),
    "million/cumm": ("millions/cumm", "mill/cumm", "mil/cumm", "million/cmm", "millions/cmm", "mill/cmm", "million/ul", "10^6/ul"),
    "cells/cumm": ("/cumm", "/cu.mm", "/cmm", "cells/cu.mm", "cells/cmm", "cells/ul", "/ul"),
    "mm/hr": ("mm/1sthr", "mm/1st", "mm/1hr"),
    "µIU/mL": ("miu/l",),  # the same number
    "thousand/cumm": ("10^3/ul", "x10^3/ul", "thou/cumm", "thousand/cumm", "thou/ul"),
}.items():
    for _way in _ways:
        UNIT_KEYS[_unit_key(_way)] = _unit

# Counts printed on another scale, turned into ours. The factor is exact, so nothing is estimated.
RESCALE = {("Platelet Count", "cells/cumm"): 1e-5, ("Platelet Count", "thousand/cumm"): 1e-2,
           ("Total Leucocyte Count", "thousand/cumm"): 1e3}

ALIASES = sorted(
    ((_squash(a), name, len(a)) for name, (aliases, _) in TESTS.items() for a in aliases),
    key=lambda item: -len(item[0]),
)


def match_test(line: str) -> tuple[str, str] | None:
    """Return (test name, rest of line) if the line starts with a known test."""
    line = line.strip().lstrip("*•|. ")
    best: tuple[float, int, str, int] | None = None
    # Candidate split points: every place where a name could end.
    ends = [m.start() for m in re.finditer(r"(?<=[^\s])(?=\s|:|\|)", line)] + [len(line)]
    for end in ends:
        head = _squash(line[:end])
        if not head:
            continue
        for alias, name, _ in ALIASES:
            if head == alias:
                score = 1.0
            elif len(alias) >= 8 and abs(len(head) - len(alias)) <= 2:
                score = SequenceMatcher(None, head, alias).ratio()
            else:
                continue
            if score >= 0.9 and (best is None or (score, len(alias)) > best[:2]):
                best = (score, len(alias), name, end)
    if best is None:
        return None
    return best[2], line[best[3]:]


def parse_row(line: str) -> Row | None:
    matched = match_test(line)
    if matched is None:
        return None
    test, rest = matched
    expected_unit = TESTS[test][1]

    unit = None
    for token in re.split(r"[\s|]+", rest):
        if token.strip("()[]:") == "%":
            unit = "%"
        elif (key := _unit_key(token)) in UNIT_KEYS:
            unit = UNIT_KEYS[key]
        if unit:
            rest = rest.replace(token, " ", 1)
            break

    if unit == "mEq/L" and expected_unit == "mmol/L":
        unit = "mmol/L"  # the same amount for sodium, potassium and chloride

    for words, sign in WORDED:
        rest = words.sub(f" {sign} ", rest)
    low = high = None
    if m := RANGE.search(rest):
        if m[1]:
            low, high = _number(m[1]), _number(m[2])
        elif m[3] == "<":
            high = _number(m[4])
        else:
            low = _number(m[4])
        rest = rest[: m.start()] + " " + rest[m.end():]

    values = VALUE.findall(rest)
    if not values:
        return None
    row = Row(test, _number(values[0]), unit, low, high)
    # "1,50,000 /cumm" platelets is 1.5 lakh. A small number under that unit is left alone and flagged.
    factor = RESCALE.get((test, unit))
    if factor and not (factor == 1e-5 and row.value < 1000):
        row.value, row.low, row.high = (None if n is None else round(n * factor, 4) for n in (row.value, row.low, row.high))
        low, high, unit = row.low, row.high, expected_unit
        row.unit = unit

    if len(values) > 1:
        row.review.append("more than one number on the line")
    if unit != expected_unit:
        row.review.append("unit missing or unexpected")
    if low is None and high is None:
        row.review.append("no reference range found")
    elif low is not None and high is not None and low >= high:
        row.review.append("range looks wrong")
    else:
        # A dropped or added decimal point usually lands far outside the range.
        if high is not None and row.value > high * 4:
            row.review.append("far above the range")
        if low and row.value < low / 4:
            row.review.append("far below the range")

    smallest, largest = LIMITS[test]
    # A lower limit of 0 is normal on a report, so it is not judged.
    if any(n is not None and not smallest <= n <= largest for n in (row.value, low or None, high)):
        row.review.append("number is not believable for this test")
    return row


def cross_check(main: list[Row], second: list[Row], strict: bool = False) -> list[Row]:
    """Flag rows that an independent reader contradicts or cannot confirm.

    The value must be read identically by both. For unit and range limits, strict
    also flags a field the second reader failed to read; otherwise only a
    different reading counts. Rows only the second reader found are kept, flagged.
    """
    other = {r.test: r for r in second}
    for row in main:
        match = other.pop(row.test, None)
        if match is None or match.value != row.value:
            row.review.append("second reader did not confirm the value")
            continue
        for name in ("unit", "low", "high"):
            mine, theirs = getattr(row, name), getattr(match, name)
            if mine != theirs and (strict or (mine is not None and theirs is not None)):
                row.review.append(f"second reader disagrees on {name}")
    for row in other.values():
        row.review.append("found by the second reader only")
    return main + list(other.values())


def parse(text: str) -> list[Row]:
    rows: dict[str, Row] = {}
    for line in text.splitlines():
        if row := parse_row(line):
            if row.test in rows:
                rows[row.test].review.append("test appears twice")
            else:
                rows[row.test] = row
    return list(rows.values())


# A test we do not know: a name, a number, an optional unit and a printed range, set out in columns.
OTHER_ROW = re.compile(
    rf"^\s*([A-Za-z][A-Za-z ()\-/.,]{{2,40}}?)\s{{2,}}[*:]?\s*({NUMBER})\s*[*HL]?\s+"
    rf"(?:([A-Za-z%µ/][A-Za-z%µ/\d^.]{{0,11}})\s+)?({NUMBER})\s*[-–]\s*({NUMBER})\s*(?:[A-Za-z%µ/\d^.]{{0,12}})?\s*$"
)
PERSONAL = re.compile(r"(?i)name|age|sex|date|phone|mobile|address|doctor|\bdr\b|\bmr|\bmrs|\bms\b|patient|sample|lab\b|ref|uhid|id\b")


def other_rows(text: str) -> list[Row]:
    """Rows for tests outside the catalogue, so they are shown rather than silently dropped."""
    rows: dict[str, Row] = {}
    for line in text.splitlines():
        if match_test(line) or not (m := OTHER_ROW.match(line)) or PERSONAL.search(m[1]):
            continue
        low, high = _number(m[4]), _number(m[5])
        if low < high:
            name = " ".join(m[1].split()).strip(" .,")
            rows.setdefault(name, Row(name, _number(m[2]), m[3], low, high))
    return list(rows.values())
