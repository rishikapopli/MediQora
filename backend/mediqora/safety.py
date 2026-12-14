"""Checks on anything an AI writes. They catch slips, not every error."""

import re
import unicodedata

from .catalog import TESTS, UNITS

NUMBER = re.compile(r"(?<![A-Za-z\d.])\d+(?:\.\d+)?(?![A-Za-z\d])")
DOSE = re.compile(r"(?i)\d\s*(?:mg|mcg|µg|g|iu|ml|tablets?|capsules?)\b(?!\s*/)")
# Words that must survive translation exactly: units, test names and shorthand like BD or TDS.
TERMS = re.compile(
    r"(?<![A-Za-z])(?:"
    + "|".join(sorted((re.escape(t) for t in {*TESTS, *UNITS} if t != "%"), key=len, reverse=True))
    + r"|[A-Z]{2,}\d*|[A-Za-z]+\d[A-Za-z\d]*)(?![A-Za-z])"
)


def plain_digits(text: str) -> str:
    """Devanagari and Gurmukhi digits read as 0-9; thousands commas removed."""
    text = "".join(str(unicodedata.digit(c)) if c.isdigit() else c for c in text)
    return re.sub(r"(?<=\d),(?=\d)", "", text)


def numbers(text: str) -> list[float]:
    return sorted(float(n) for n in re.findall(r"\d+(?:\.\d+)?", plain_digits(text)))


def same_facts(source: str, translation: str) -> None:
    """A translated line must keep every number and medical term of the original."""
    if numbers(source) != numbers(translation):
        raise ValueError(f"numbers changed in the line: {source!r}")
    missing = [t for t in TERMS.findall(source) if t not in translation]
    if missing:
        raise ValueError(f"keep these exactly as written: {', '.join(missing)}")


def no_new_numbers(text: str, known: set[float], names: list[str]) -> None:
    plain = plain_digits(text)
    for name in names:
        plain = plain.replace(name, "")
    plain = re.sub(r"(?i)type[ -]?[12]\b", "", plain)
    if DOSE.search(plain):
        raise ValueError("do not give any dose or amount of medicine or supplement")
    if extra := [n for n in NUMBER.findall(plain) if float(n) not in known]:
        raise ValueError(f"do not state numbers that are not in the input ({', '.join(extra[:3])})")
