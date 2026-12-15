"""What a report says, worked out by plain rules: no AI, nothing leaves this computer.

Every statement comes from the numbers and the lab's own range. A value that still
needs checking is never called high or low.

    python -m mediqora.analyse report.pdf [older_report.pdf] [--explain en|hi|pa]
"""

import sys
from pathlib import Path

from .interpret import related, urgent


def status(row: dict) -> str:
    low, high, value = row["low"], row["high"], row["value"]
    if row.get("needs_check"):
        return "check"
    if low is None and high is None:
        return "no_range"
    if low is not None and value < low:
        return "low"
    if high is not None and value > high:
        return "high"
    return "in_range"


def change(row: dict, earlier: dict) -> dict | None:
    """Compare with the same test on an earlier report, only when both are trustworthy."""
    if row.get("needs_check") or earlier.get("needs_check") or row["unit"] != earlier["unit"]:
        return None
    difference = round(row["value"] - earlier["value"], 3)
    return {
        "trend": trend(row, earlier),
        "previous": earlier["value"],
        "difference": difference,
        "direction": "up" if difference > 0 else "down" if difference < 0 else "same",
        "previous_status": status(earlier),
    }


def _outside(row: dict) -> float:
    """How far outside the lab's range a value is; zero inside it."""
    if row["low"] is not None and row["value"] < row["low"]:
        return row["low"] - row["value"]
    if row["high"] is not None and row["value"] > row["high"]:
        return row["value"] - row["high"]
    return 0


def trend(row: dict, earlier: dict) -> str:
    """Judged only against the range: moving towards it is improving, away is worsening."""
    if row["low"] is None and row["high"] is None:
        return "not_judged"
    now, before = _outside(row), _outside({**row, "value": earlier["value"]})
    if now == before == 0 or abs(row["value"] - earlier["value"]) <= 0.03 * abs(earlier["value"]):
        return "stable"
    return "improving" if now < before else "worsening" if now > before else "stable"


# Fixed wording, not AI: the same questions in each language, with the test name as printed on the report.
# {t} is the test name. Not yet read by a fluent speaker.
QUESTIONS = {
    "en": {
        "urgent": "My {t} result was flagged as needing prompt attention. What should I do now?",
        "low": "My {t} is below the lab's range. What could that mean for me?",
        "high": "My {t} is above the lab's range. What could that mean for me?",
        "up": "My {t} has gone up since last time. Should we test it again, and when?",
        "down": "My {t} has gone down since last time. Should we test it again, and when?",
        "check": "Some values on my report were hard to read. Can we go through the original together?",
    },
    "hi": {
        "urgent": "मेरी {t} की जाँच को तुरंत ध्यान देने योग्य बताया गया है। अब मुझे क्या करना चाहिए?",
        "low": "मेरा {t} लैब की सीमा से कम है। इसका मेरे लिए क्या मतलब हो सकता है?",
        "high": "मेरा {t} लैब की सीमा से ज़्यादा है। इसका मेरे लिए क्या मतलब हो सकता है?",
        "up": "पिछली बार से मेरा {t} बढ़ गया है। क्या हमें इसे दोबारा जाँचना चाहिए, और कब?",
        "down": "पिछली बार से मेरा {t} घट गया है। क्या हमें इसे दोबारा जाँचना चाहिए, और कब?",
        "check": "मेरी रिपोर्ट के कुछ मान पढ़ने में मुश्किल थे। क्या हम मूल रिपोर्ट साथ में देख सकते हैं?",
    },
    "pa": {
        "urgent": "ਮੇਰੀ {t} ਦੀ ਜਾਂਚ ਨੂੰ ਤੁਰੰਤ ਧਿਆਨ ਦੇਣ ਯੋਗ ਦੱਸਿਆ ਗਿਆ ਹੈ। ਹੁਣ ਮੈਨੂੰ ਕੀ ਕਰਨਾ ਚਾਹੀਦਾ ਹੈ?",
        "low": "ਮੇਰਾ {t} ਲੈਬ ਦੀ ਹੱਦ ਤੋਂ ਘੱਟ ਹੈ। ਇਸ ਦਾ ਮੇਰੇ ਲਈ ਕੀ ਮਤਲਬ ਹੋ ਸਕਦਾ ਹੈ?",
        "high": "ਮੇਰਾ {t} ਲੈਬ ਦੀ ਹੱਦ ਤੋਂ ਵੱਧ ਹੈ। ਇਸ ਦਾ ਮੇਰੇ ਲਈ ਕੀ ਮਤਲਬ ਹੋ ਸਕਦਾ ਹੈ?",
        "up": "ਪਿਛਲੀ ਵਾਰ ਤੋਂ ਮੇਰਾ {t} ਵਧ ਗਿਆ ਹੈ। ਕੀ ਸਾਨੂੰ ਇਸ ਨੂੰ ਦੁਬਾਰਾ ਜਾਂਚਣਾ ਚਾਹੀਦਾ ਹੈ, ਅਤੇ ਕਦੋਂ?",
        "down": "ਪਿਛਲੀ ਵਾਰ ਤੋਂ ਮੇਰਾ {t} ਘਟ ਗਿਆ ਹੈ। ਕੀ ਸਾਨੂੰ ਇਸ ਨੂੰ ਦੁਬਾਰਾ ਜਾਂਚਣਾ ਚਾਹੀਦਾ ਹੈ, ਅਤੇ ਕਦੋਂ?",
        "check": "ਮੇਰੀ ਰਿਪੋਰਟ ਦੇ ਕੁਝ ਮੁੱਲ ਪੜ੍ਹਨੇ ਔਖੇ ਸਨ। ਕੀ ਅਸੀਂ ਅਸਲ ਰਿਪੋਰਟ ਇਕੱਠੇ ਦੇਖ ਸਕਦੇ ਹਾਂ?",
    },
}


NOTES = {
    "en": "Compared with the range printed by your lab. This is not a diagnosis.",
    "hi": "लैब द्वारा छपी सीमा से तुलना की गई है। यह निदान नहीं है।",
    "pa": "ਲੈਬ ਵੱਲੋਂ ਛਾਪੀ ਹੱਦ ਨਾਲ ਤੁਲਨਾ ਕੀਤੀ ਗਈ ਹੈ। ਇਹ ਨਿਦਾਨ ਨਹੀਂ ਹੈ।",
}


def questions(results: list[dict], lang: str = "en") -> list[str]:
    """Things worth asking. They ask; they never suggest a cause or a treatment."""
    q = QUESTIONS.get(lang, QUESTIONS["en"])
    out = [q["urgent"].format(t=r["test"]) for r in results if r.get("urgent")]
    for r in results:
        if r["status"] in ("low", "high"):
            out.append(q[r["status"]].format(t=r["test"]))
            if r["change"] and r["change"]["direction"] != "same":
                out.append(q[r["change"]["direction"]].format(t=r["test"]))
    if any(r["status"] == "check" for r in results):
        out.append(q["check"])
    return out[:10]


def analyse(report: dict, earlier: list[dict] = (), lang: str = "en") -> dict:
    """`earlier` holds older reports, newest first."""
    results = []
    values = {r["test"]: r for r in report["results"]}
    for row in report["results"]:
        previous = next((r for old in earlier for r in old["results"] if r["test"] == row["test"]), None)
        results.append({
            **{k: row[k] for k in ("test", "value", "unit", "low", "high")},
            "status": status(row),
            "review": row.get("review", []),  # why a person should check it; shown, never sent to an AI
            "confirmed": bool(row.get("confirmed")),
            "change": change(row, previous) if previous else None,
            "urgent": not row.get("needs_check") and urgent(row["test"], row["value"]),
            "related": [{k: values[t][k] for k in ("test", "value", "unit")} | {"status": status(values[t])} for t in related(row["test"]) if t in values],
            "not_on_report": [t for t in related(row["test"]) if t not in values],
        })
    order = {"low": 0, "high": 0, "check": 1, "no_range": 2, "in_range": 3}
    results.sort(key=lambda r: order[r["status"]])
    counts = {s: sum(r["status"] == s for r in results) for s in ("low", "high", "in_range", "no_range", "check")}
    return {
        "report_date": report.get("report_date"),
        "results": results,
        "counts": counts,
        "questions": questions(results, lang),
        "note": "Compared with the range printed by your lab. This is not a diagnosis.",
    }


def history(reports: list[dict]) -> dict[str, list[dict]]:
    """Each test over time, oldest first, from dated reports and readable values.
    Two reports from the same day count once (the later upload wins), so a re-upload is not a second result."""
    series: dict[str, dict[str, dict]] = {}
    for report in sorted((r for r in reports if r.get("report_date")), key=lambda r: (r["report_date"], r.get("added", 0))):
        for row in report["results"]:
            if not row.get("needs_check"):
                series.setdefault(row["test"], {})[report["report_date"]] = {
                    "date": report["report_date"], "value": row["value"], "unit": row["unit"], "status": status(row),
                    "low": row.get("low"), "high": row.get("high"),
                }
    return {test: list(points.values()) for test, points in series.items() if len(points) > 1}


def history_summary(reports: list[dict], tests: dict[str, list[dict]]) -> dict[str, int]:
    """Counts for the top of the trends page, so that an empty page can say why."""
    dated = len({r["report_date"] for r in reports if r.get("report_date")})
    return {
        "reports": len(reports),
        "dated": dated,
        "undated": sum(1 for r in reports if not r.get("report_date")),
        "tracked": len(tests),
        "outside": sum(1 for points in tests.values() if points[-1]["status"] in ("low", "high")),
    }


def explain_on_screen(report: dict, found: dict, lang: str) -> None:
    from .ai import Service
    from .config import load_env
    from .errors import Problem
    from .interpret import interpret

    load_env()
    try:
        answer = interpret(found, report.get("age"), report.get("sex"), None, lang, Service())
    except Problem as problem:
        print("\n" + problem.message)
        return
    print("\n" + answer["summary"])
    for test, card in answer["cards"].items():
        print(f"\n{test}: {card['meaning']}")
    print("\n" + answer["note"])


def main(paths: list[str]) -> int:
    import json
    from dataclasses import asdict

    from . import mask
    from .reports import extract, report_date

    lang = None
    if "--explain" in paths:
        at = paths.index("--explain")
        lang = paths[at + 1] if at + 1 < len(paths) else "en"
        paths = paths[:at] + paths[at + 2:]
    if not paths:
        print(__doc__.strip(), file=sys.stderr)
        return 2
    loaded = []
    for path in map(Path, paths):
        text, rows = extract(path)
        who = json.loads(mask.payload(text))
        loaded.append({"age": who["age"], "sex": who["sex"], "report_date": report_date(text), "results": [{**asdict(r), "needs_check": bool(r.review)} for r in rows]})
    found = analyse(loaded[0], loaded[1:])
    if not found["results"]:
        print("No supported test results were found in that file.")
        return 1
    words = {"low": "BELOW range", "high": "ABOVE range", "in_range": "in range", "no_range": "no range printed", "check": "CHECK the original"}
    for r in found["results"]:
        low, high = r["low"], r["high"]
        shown = (
            f"(range {low} - {high})" if low is not None and high is not None
            else f"(range up to {high})" if high is not None
            else f"(range {low} or more)" if low is not None
            else ""
        )
        moved = f"  was {r['change']['previous']}" if r["change"] else ""
        print(f"{r['test']:<26}{r['value']:>10} {r['unit'] or '':<14}{words[r['status']]:<20}{shown}{moved}")
    if found["questions"]:
        print("\nQuestions for your doctor:")
        for q in found["questions"]:
            print(" -", q)
    print("\n" + found["note"])
    if lang:
        explain_on_screen(loaded[0], found, lang)
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
