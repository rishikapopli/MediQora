"""Looks for each medicine in the others' official labels. No scores are invented.

The free government interaction database was retired in 2024, so label text is the evidence.
Finding nothing never means a combination is safe.
"""

import re
from itertools import combinations

from .errors import Problem
from .medicines import DAILYMED, Medicines, clean, text_of
from .naming import ingredients as from_composition

CHECKED = [
    ("Boxed warning", ("boxed_warning",)),
    ("Contraindications", ("contraindications", "do_not_use")),
    ("Drug interactions", ("drug_interactions",)),
    ("Warnings", ("warnings_and_cautions", "warnings", "precautions", "ask_doctor", "ask_doctor_or_pharmacist")),
]
FOOD = re.compile(r"(?i)\b(food|meals?|alcohol|grapefruit|milk|dairy|caffeine)\b")
# Labels often warn about a whole group instead of naming the medicine.
CLASS_WORDS = {
    "nonsteroidal anti-inflammatory": ["NSAID", "nonsteroidal anti-inflammatory", "non-steroidal anti-inflammatory"],
    "vitamin k antagonist": ["anticoagulant", "vitamin K antagonist"],
    "angiotensin converting enzyme inhibitor": ["ACE inhibitor", "angiotensin converting enzyme"],
    "angiotensin 2 receptor blocker": ["angiotensin receptor blocker", "ARBs"],
    "hmg-coa reductase inhibitor": ["statin", "HMG-CoA reductase"],
    "proton pump inhibitor": ["proton pump inhibitor"],
    "serotonin reuptake inhibitor": ["SSRI", "serotonin reuptake inhibitor", "serotonergic"],
    "platelet aggregation inhibitor": ["antiplatelet"],
}


def sentences(text: str, pattern: re.Pattern, limit: int = 3) -> list[str]:
    """Short quotes around each match. Over-the-counter labels use bullets rather than full stops."""
    found = []
    for sentence in re.split(r"(?<=[.!?])\s+|\s*[•■]\s*", " ".join(text.split())):
        if match := pattern.search(sentence):
            if len(sentence) > 320:
                start = max(0, match.start() - 150)
                sentence = ("…" if start else "") + sentence[start : start + 320].strip() + "…"
            if sentence not in found:
                found.append(sentence)
                if len(found) == limit:
                    break
    return found


def words(terms: list[str]) -> re.Pattern:
    return re.compile(r"(?i)\b(" + "|".join(re.escape(t) for t in terms) + r")s?\b")


def evidence(label: dict, pattern: re.Pattern) -> list[dict]:
    return [{"section": name, "quote": q} for name, fields in CHECKED for q in sentences(text_of(label, fields), pattern, 2)]


def names_of(item: dict) -> list[str]:
    """Every way the other label might write this medicine."""
    extra = item["label"].get("openfda", {}).get("substance_name", []) if item["label"] else []
    single = extra if len(item["ingredients"]) == len(extra) else []
    return list(dict.fromkeys([*item["ingredients"], *[e.lower() for e in single], item["asked"]]))


def classes_of(item: dict) -> list[str]:
    return [w for c in item["classes"] for w in CLASS_WORDS.get(c.lower(), [])]


def source(item: dict) -> dict:
    return {"title": f"US FDA label for {item['name']}", "url": DAILYMED + item["label"].get("set_id", "")}


def check(medicines: Medicines, names, conditions=()) -> dict:
    if not isinstance(names, list) or not 1 <= len(names) <= 8 or not all(isinstance(n, str) for n in names):
        raise Problem(400, "Enter between one and eight medicines or supplements.")
    if not isinstance(conditions, (list, tuple)) or len(conditions) > 5:
        raise Problem(400, "Enter up to five conditions.")
    conditions = [clean(c) for c in conditions]

    # A whole composition from a strip is checked ingredient by ingredient.
    names = [part for name in names for part in from_composition(name[:300])]
    if not 1 <= len(names) <= 8:
        raise Problem(400, "Enter between one and eight medicines or supplements.")
    items, unknown = [], []
    for name in names:
        found = medicines.identify(name)
        if not found:
            unknown.append({"name": clean(name), "suggestions": medicines.suggestions(clean(name))})
            continue
        found["label"] = medicines.label(found["ingredients"])
        ingredient = medicines._related(found["rxcui"], "IN").get("IN", [{"rxcui": found["rxcui"]}])[0]["rxcui"]
        found["classes"] = medicines.classes(ingredient)
        items.append(found)

    pairs = []
    for a, b in combinations(items, 2):
        shared = sorted(set(a["ingredients"]) & set(b["ingredients"]))
        direct, related, sources = [], [], []
        for holder, other in ((a, b), (b, a)):
            if not holder["label"]:
                continue
            hits = evidence(holder["label"], words(names_of(other)))
            group = [] if hits or not classes_of(other) else evidence(holder["label"], words(classes_of(other)))
            for hit in hits + group:
                hit["label_of"] = holder["name"]
            direct += hits
            related += group
            if hits or group:
                sources.append(source(holder))
        if direct:
            status, explanation = "known", "An official label for one of these names the other."
        elif related:
            status, explanation = "potential", "A label warns about a group of medicines that the other one belongs to."
        elif a["label"] and b["label"]:
            status, explanation = "none_found", "Neither label mentions the other. This does not show that they are safe together."
        else:
            status, explanation = "insufficient", "An official label was not available for both, so this could not be properly checked."
        pairs.append({
            "between": [a["name"], b["name"]], "status": status, "explanation": explanation,
            "evidence": (direct or related)[:6], "sources": sources,
            "same_ingredient": shared,
        })

    notes = []
    for item in items:
        if not item["label"]:
            continue
        food = evidence(item["label"], FOOD)
        health = [{**e, "condition": c} for c in conditions for e in evidence(item["label"], words([c]))]
        notes.append({"medicine": item["name"], "food": food[:3], "conditions": health[:6], "source": source(item)})

    return {
        "identified": [{k: i[k] for k in ("asked", "rxcui", "name", "ingredients")} | {"has_label": bool(i["label"])} for i in items],
        "unidentified": unknown,
        "pairs": sorted(pairs, key=lambda p: ["known", "potential", "insufficient", "none_found"].index(p["status"])),
        "notes": notes,
        "note": "Checked against the text of US FDA labels only. Not finding an interaction does not mean a combination is safe. "
        "No severity score is given because these sources do not provide one. Ask your pharmacist or doctor before changing anything.",
    }
