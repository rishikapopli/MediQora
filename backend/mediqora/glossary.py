"""MediGlossary: our short three-language index, with full profiles read from MedlinePlus."""

import html
import json
import re
import unicodedata
from difflib import SequenceMatcher, get_close_matches
from functools import lru_cache
from pathlib import Path

from .errors import Problem
from .medicines import clean
from .pages import plain, sections
from .sources import Sources

DATA = Path(__file__).parent / "data" / "glossary.json"
LABS = "https://medlineplus.gov/lab-tests/"
SEARCH = "https://wsearch.nlm.nih.gov/ws/query"
CATEGORIES = {
    "blood": "Blood and haematology", "vitamins": "Vitamins and minerals", "hormones": "Hormones and endocrinology",
    "cardiovascular": "Heart and circulation", "liver": "Liver health", "kidney": "Kidney health",
    "digestive": "Digestive health", "respiratory": "Breathing and lungs", "reproductive": "Reproductive health",
    "neurology": "Brain and nerves", "immunology": "Immunity", "conditions": "Diseases and conditions",
    "procedures": "Medical procedures", "diagnostics": "Diagnostic tests", "terminology": "Medical words",
    "medicines": "Common medicines",
}
TYPES = {"test": "Test", "condition": "Condition", "procedure": "Procedure", "term": "Word", "medicine": "Medicine"}
RANGE_NOTE = (
    "Use the range printed on your own report. It depends on the laboratory and method, the unit, "
    "and often your age, sex and pregnancy. MediQora does not supply a range of its own."
)
ATTENTION = "If you feel very unwell, or a doctor or lab has asked you to act quickly, do not wait: contact a doctor, or dial 112 (in many states, 108 for an ambulance)."


@lru_cache(maxsize=1)
def entries() -> list[dict]:
    return json.loads(DATA.read_text(encoding="utf-8"))


def by_id(ident: str) -> dict | None:
    return next((e for e in entries() if e["id"] == ident), None)


def fold(text: str) -> str:
    return " ".join(unicodedata.normalize("NFKC", text).casefold().replace("-", " ").split())


# Everyday words used in India, including Hindi and Punjabi typed in English letters. Search only.
LOCAL = {
    "diabetes": ("sugar", "sugar ki bimari", "madhumeh"), "blood-glucose": ("sugar test", "sugar level"), "hba1c": ("sugar 3 month test",),
    "blood-pressure": ("bp",), "hypertension": ("high bp", "bp high"), "anaemia": ("khoon ki kami", "khun di kami"),
    "jaundice": ("peeliya", "piliya"), "kidney-stones": ("pathri",), "asthma": ("dama", "dama rog"), "tuberculosis": ("tb", "tapedik"),
    "fever": ("bukhar", "taap"), "diarrhoea": ("dast", "loose motion"), "constipation": ("kabz", "kabj"), "acidity": ("gas", "pet me jalan"),
    "typhoid": ("motijhara", "miyadi bukhar"), "seizure": ("mirgi", "daura"), "stroke": ("lakwa",), "heart-attack": ("dil ka daura",),
    "pcos": ("pcod",), "tsh": ("thyroid",), "haemoglobin": ("khoon", "khun"), "migraine": ("aadha sir dard",),
}


def _score(entry: dict, q: str) -> float:
    names = [fold(n) for n in (entry["term"], entry["full"], entry["hi"], entry["pa"], *entry["aka"], *LOCAL.get(entry["id"], ())) if n]
    if q in names:
        return 4
    if any(n.startswith(q) for n in names):
        return 3
    if len(q) >= 3 and any(q in n for n in names):
        return 2.5
    if len(q) >= 3 and q in fold(" ".join(entry["meaning"].values())):
        return 2
    if len(q) >= 4:  # a typing slip
        words = [w for n in names for w in [n, *n.split()]]
        best = max((SequenceMatcher(None, q, w).ratio() for w in words), default=0)
        if best >= 0.75:
            return best
    return 0


def search(q: str = "", category: str = "", kind: str = "") -> dict:
    pool = [e for e in entries() if (not category or e["category"] == category) and (not kind or e["type"] == kind)]
    query = fold(q[:80])
    if query:
        scored = sorted(((_score(e, query), e) for e in pool), key=lambda x: (-x[0], x[1]["term"]))
        found = [e for s, e in scored if s > 0]
        if found and scored[0][0] >= 2:
            found = [e for s, e in scored if s >= 2]
    else:
        found = sorted(pool, key=lambda e: e["term"].lower())
    near = []
    if query and not found:
        names = {fold(e["term"]): e["term"] for e in entries()}
        near = [names[n] for n in get_close_matches(query, names, n=4, cutoff=0.5)]
    return {"terms": found, "suggestions": near, "categories": CATEGORIES, "types": TYPES}


def related(entry: dict) -> list[dict]:
    """Same source page or same catalogue family first, then the same category."""
    from .interpret import related as family

    tests = set(family(entry["test"])) if entry["test"] else set()
    same = [e for e in entries() if e["id"] != entry["id"] and (e["test"] in tests or (entry["lab"] and e["lab"] == entry["lab"]))]
    same += [e for e in entries() if e["id"] != entry["id"] and e["category"] == entry["category"] and e not in same]
    return [{"id": e["id"], "term": e["term"]} for e in same[:8]]


class Glossary:
    def __init__(self, sources: Sources):
        self.sources = sources

    def lab_page(self, slug: str) -> dict:
        url = f"{LABS}{slug}/"
        page = self.sources.text("MedlinePlus", url, ttl=7 * 86400, missing=None)
        blocks = [s for block in re.findall(r'<div class="mp-content">(.*?)</div>\s*</section>', page, re.S) for s in sections(block)]
        if not blocks:
            raise Problem(502, "The MedlinePlus page could not be read.")
        skip = re.compile(r"(?i)^(references|related|overview$)")
        references = [p for s in blocks if s["heading"] == "References" for p in s["paragraphs"]]
        updated = re.search(r"Last (?:updated|reviewed)\s+([A-Z][a-z]+ \d{1,2}, \d{4})", page)
        return {
            "sections": [s for s in blocks if not skip.match(s["heading"])],
            "references": [r.lstrip("• ")[:400] for r in references][:8],
            "source": {"title": plain(re.search(r"<h1[^>]*>(.*?)</h1>", page, re.S)[1]), "url": url, "publisher": "MedlinePlus, US National Library of Medicine",
                       "date": updated[1] if updated else ""},
        }

    def topics(self, q: str, limit: int = 6) -> list[dict]:
        """MedlinePlus health topics, which also answers searches by symptom or condition."""
        xml = self.sources.text("MedlinePlus", SEARCH, {"db": "healthTopics", "term": clean(q), "retmax": limit, "tool": "mediqora"})
        out = []
        for url, body in re.findall(r'<document rank="\d+" url="([^"]+)">(.*?)</document>', xml, re.S):
            fields: dict[str, list[str]] = {}
            for name, value in re.findall(r'<content name="([^"]+)">(.*?)</content>', body, re.S):
                fields.setdefault(name, []).append(html.unescape(value))
            if "title" not in fields or "FullSummary" not in fields:
                continue
            markup = re.sub(r'<span class="qt\d+">|</span>', "", fields["FullSummary"][0])
            out.append({"title": plain(fields["title"][0]), "url": url, "html": markup, "also": [plain(a) for a in fields.get("altTitle", [])]})
        return out

    def topic(self, title: str) -> dict:
        found = self.topics(title)
        wanted = fold(title)
        match = next((t for t in found if fold(t["title"]) == wanted), None) or next((t for t in found if wanted in map(fold, t["also"])), None) or (found[0] if found else None)
        if not match:
            raise Problem(404, "MedlinePlus has no page for that.")
        return {
            "title": match["title"],
            "sections": sections(match["html"], first="About"),
            "references": [],
            "source": {"title": match["title"], "url": match["url"], "publisher": "MedlinePlus, US National Library of Medicine", "date": ""},
        }

    def detail(self, ident: str) -> dict:
        if ident.startswith("topic:"):
            found = self.topic(ident[6:])
            return {"term": None, "title": found["title"], "profile": found, "related": [], "range_note": "", "attention": ATTENTION, "problem": ""}
        entry = by_id(ident)
        if not entry:
            raise Problem(404, "That word is not in the glossary.")
        profile, problem = None, ""
        try:
            if entry["lab"]:
                profile = self.lab_page(entry["lab"])
            elif entry["topic"]:
                profile = self.topic(entry["topic"])
        except Problem as error:
            problem = error.message
        return {
            "term": entry, "title": entry["term"], "profile": profile, "related": related(entry),
            "range_note": RANGE_NOTE if entry["type"] == "test" else "", "attention": ATTENTION, "problem": problem,
        }


def for_report(results: list[dict]) -> dict:
    """Glossary entries for a report's tests, and results that are usually read together."""
    from .interpret import GROUPS

    links = {}
    for row in results:
        if entry := next((e for e in entries() if e["test"] == row["test"] or fold(row["test"]) in map(fold, (e["term"], *e["aka"]))), None):
            links[row["test"]] = {"id": entry["id"], "term": entry["term"]}
    outside = {r["test"]: r["status"] for r in results if r["status"] in ("low", "high")}
    patterns = []
    for group in GROUPS:
        together = [t for t in group if t in outside]
        if len(together) >= 2 and not any(set(together) <= {x["test"] for x in p} for p in patterns):
            patterns.append([{"test": t, "status": outside[t], "term": links.get(t)} for t in together])
    return {"links": links, "patterns": patterns, "note": "These results are usually read together. That is not a diagnosis: only a doctor can say what they mean for you."}
