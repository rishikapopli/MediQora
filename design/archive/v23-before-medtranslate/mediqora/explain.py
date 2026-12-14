"""Plain-language explanations from Claude.

Only what `outgoing()` builds is sent: known test names, numbers, units, the lab's
range, age and sex. No name, number, date, file or line of the report leaves here.
Needs the `anthropic` package and your own credentials (`ant auth login`, or
ANTHROPIC_API_KEY).
"""

import json
import re

from .errors import Problem

MODEL = "claude-opus-5-5"
LANGUAGES = {"en": "English", "hi": "Hindi", "pa": "Punjabi (Gurmukhi script)"}

SYSTEM = """You explain blood test results to an adult in India who has no medical training.
The input is JSON taken from their own lab report. Write in the language asked for, in short, warm,
everyday sentences.

For each result: say what the test looks at, then where their value sits against the range their
lab printed, using the given status. You may mention, in general terms, what a doctor might want to
look into, as something to ask about.

You explain; you do not diagnose or treat. Do not say they have a condition, name a medicine,
supplement, diet or dose, or tell them something is nothing to worry about. Do not state any number
that is not in the input. Keep test names as given. Questions should be ones they can ask their doctor."""

# A figure followed by a dosing word means advice slipped in.
DOSE = re.compile(r"(?i)\d\s*(?:mg|mcg|µg|g|iu|ml|tablets?|capsules?)\b(?!\s*/)")
NUMBER = re.compile(r"(?<![A-Za-z\d.])\d+(?:\.\d+)?(?![A-Za-z\d])")


def outgoing(analysis: dict, age, sex) -> dict:
    """Exactly what is sent. Values still to be checked are held back."""
    results = [
        {
            **{k: r[k] for k in ("test", "value", "unit", "low", "high", "status")},
            "previous_value": r["change"]["previous"] if r["change"] else None,
        }
        for r in analysis["results"]
        if r["status"] != "check"
    ]
    return {"age": age, "sex": sex, "results": results}


def _schema(tests: list[str]) -> dict:
    def obj(properties):
        return {"type": "object", "properties": properties, "required": list(properties), "additionalProperties": False}

    text = {"type": "string"}
    return obj({
        "summary": text,
        "results": {"type": "array", "items": obj({"test": {"type": "string", "enum": tests}, "explanation": text})},
        "questions": {"type": "array", "items": text},
    })


def check(answer: dict, sent: dict) -> None:
    """Refuse an answer that goes beyond the report. This catches slips, not every error."""
    tests = [r["test"] for r in sent["results"]]
    named = [r["test"] for r in answer["results"]]
    if sorted(named) != sorted(tests):
        raise ValueError("results do not match the report")
    known = {float(v) for r in sent["results"] for k, v in r.items() if k in ("value", "low", "high", "previous_value") and v is not None}
    if sent["age"] is not None:
        known.add(float(sent["age"]))
    for text in [answer["summary"], *answer["questions"], *(r["explanation"] for r in answer["results"])]:
        plain = text.replace(",", "")
        for name in tests:
            plain = plain.replace(name, "")
        if DOSE.search(plain):
            raise ValueError("looks like dosing advice")
        if any(float(n) not in known for n in NUMBER.findall(plain)):
            raise ValueError("states a number that is not on the report")


def _client():
    try:
        import anthropic
    except ImportError:
        raise Problem(503, "Explanations are not set up on this server yet.")
    return anthropic.Anthropic(timeout=120.0, max_retries=1)


def explain(analysis: dict, age, sex, lang: str, client=None) -> dict:
    if lang not in LANGUAGES:
        raise Problem(400, "Unsupported language.")
    sent = outgoing(analysis, age, sex)
    if not sent["results"]:
        raise Problem(422, "There are no confirmed results to explain yet.")
    client = client or _client()
    try:
        response = client.beta.messages.create(
            model=MODEL,
            max_tokens=16000,
            thinking={"type": "adaptive"},
            output_config={
                "effort": "medium",
                "format": {"type": "json_schema", "schema": _schema([r["test"] for r in sent["results"]])},
            },
            betas=["server-side-fallback-2026-07-01"],
            fallbacks="default",
            system=SYSTEM,
            messages=[{"role": "user", "content": f"Language: {LANGUAGES[lang]}\n\n{json.dumps(sent, ensure_ascii=False)}"}],
        )
        if response.stop_reason != "end_turn":
            raise ValueError(f"stopped: {response.stop_reason}")
        answer = json.loads(next(b.text for b in response.content if b.type == "text"))
        check(answer, sent)
    except Exception as error:
        import logging

        logging.getLogger("mediqora").error("explanation failed: %s", type(error).__name__)
        raise Problem(502, "Could not write a safe explanation just now. Please try again.")
    return {
        **answer,
        "lang": lang,
        "held_back": [r["test"] for r in analysis["results"] if r["status"] == "check"],
        "note": "Written by AI from your report's numbers. It can be wrong and is not a diagnosis. Check with your doctor.",
    }
