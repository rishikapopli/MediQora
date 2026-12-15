"""Medicine search and profiles from RxNorm (names) and US FDA labels (openFDA).

Nothing here is written by us: every section is label text with a link to the label.
"""

import re
from difflib import SequenceMatcher

from . import brands
from .errors import Problem
from .naming import INDIAN_NAME, ingredients as from_composition, looks_like_composition, plain_name, us_name
from .sources import Sources

RXNAV = "https://rxnav.nlm.nih.gov/REST"
OPENFDA = "https://api.fda.gov/drug/label.json"
DAILYMED = "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid="
INDIA = [
    {"title": "CDSCO: approved drugs (India)", "url": "https://cdsco.gov.in/opencms/opencms/en/Approval_new/Approved-New-Drugs/"},
    {"title": "Jan Aushadhi: government generic medicines", "url": "https://janaushadhi.gov.in/"},
]
# Heading shown -> label fields. Dosing instructions are deliberately left out.
SECTIONS = [
    ("uses", "What it is used for (approved indications)", ("indications_and_usage", "purpose")),
    ("how", "How it works", ("mechanism_of_action",)),
    ("boxed", "Boxed warning: the most serious risks", ("boxed_warning",)),
    ("warnings", "Warnings and precautions", ("warnings_and_cautions", "warnings", "precautions")),
    ("contraindications", "Who should not take it (contraindications)", ("contraindications", "do_not_use")),
    ("side_effects", "Side effects (adverse reactions)", ("adverse_reactions",)),
    ("interactions", "Interactions", ("drug_interactions",)),
    ("pregnancy", "Pregnancy", ("pregnancy", "pregnancy_or_breast_feeding")),
    ("breastfeeding", "Breastfeeding", ("nursing_mothers", "lactation")),
    ("children", "Children", ("pediatric_use",)),
    ("older", "Older adults", ("geriatric_use",)),
    ("groups", "Kidney, liver and other groups", ("use_in_specific_populations",)),
    ("ask", "Ask a doctor or pharmacist first", ("ask_doctor", "ask_doctor_or_pharmacist", "stop_use", "when_using")),
    ("patient", "Official patient information", ("spl_medguide", "spl_patient_package_insert", "information_for_patients")),
    ("overdose", "Overdose", ("overdosage",)),
    ("storage", "Storage", ("storage_and_handling", "how_supplied")),
]


def clean(name: str) -> str:
    """A search word safe to put inside a source's query syntax."""
    value = " ".join(re.sub(r"[^\w\s\-]", " ", str(name)).split())[:80]
    if len(value) < 2:
        raise Problem(400, "Type at least two letters.")
    return value


def shown(name: str) -> str:
    """'paracetamol (acetaminophen)' where India and US sources use different names."""
    indian = INDIAN_NAME.get(name.lower())
    return f"{indian} ({name})" if indian else name


def text_of(label: dict, fields) -> str:
    return "\n".join(t for f in fields for t in label.get(f, []))


class Medicines:
    def __init__(self, sources: Sources):
        self.sources = sources

    # --- RxNorm: identity
    def _rx(self, path: str, **params) -> dict:
        return self.sources.json("RxNorm", f"{RXNAV}/{path}", params, ttl=7 * 86400)

    def _related(self, rxcui: str, *types: str) -> dict[str, list[dict]]:
        groups = self._rx(f"rxcui/{rxcui}/related.json", tty=" ".join(types)).get("relatedGroup", {}).get("conceptGroup", [])
        return {g["tty"]: g.get("conceptProperties", []) for g in groups}

    def identify(self, name: str) -> dict | None:
        """An exact name (generic or brand) to one RxNorm concept. Misspellings are never guessed for you."""
        asked = clean(name)
        name = clean(us_name(plain_name(asked)))
        ids = self._rx("rxcui.json", name=name, search=2).get("idGroup", {}).get("rxnormId")
        if not ids:
            return None
        props = self._rx(f"rxcui/{ids[0]}/properties.json").get("properties") or {}
        if not props:
            return None
        ingredients = [c["name"] for c in self._related(ids[0], "IN").get("IN", [])] or [props["name"]]
        return {
            "rxcui": ids[0], "name": props["name"], "type": {"IN": "ingredient", "BN": "brand (US)", "PIN": "ingredient form", "MIN": "combination"}.get(props["tty"], "product"),
            "ingredients": ingredients, "asked": asked,
        }

    def suggestions(self, name: str) -> list[str]:
        """Similar spellings for the person to choose from."""
        found = self._rx("spellingsuggestions.json", name=clean(name)).get("suggestionGroup", {}).get("suggestionList") or {}
        typed = name.lower()
        return sorted(found.get("suggestion", []), key=lambda s: -SequenceMatcher(None, typed, s.lower()).ratio())[:5]

    def classes(self, rxcui: str) -> list[str]:
        """The FDA's established pharmacologic class, from RxClass."""
        data = self._rx("rxclass/class/byRxcui.json", rxcui=rxcui, relaSource="FDASPL", relas="has_EPC")
        found = data.get("rxclassDrugInfoList", {}).get("rxclassDrugInfo", [])
        return sorted({x["rxclassMinConceptItem"]["className"] for x in found})

    # --- openFDA: labels
    def _fda(self, **params) -> dict:
        return self.sources.json("openFDA", OPENFDA, params)

    def label(self, ingredients: list[str]) -> dict | None:
        """A recent label for exactly these ingredients, preferring oral ones with full sections."""
        words = [clean(i) for i in ingredients]

        def only_these(labels):  # a label for a mixture is not a label for one of its parts
            return [x for x in labels if len(x.get("openfda", {}).get("substance_name", [])) == len(words)]

        found = []
        for field in ("substance_name", "generic_name"):  # names differ between services
            query = " AND ".join(f'openfda.{field}:"{w}"' for w in words)
            if len(words) == 1:  # prescription labels carry the full sections
                found = only_these(self._fda(search=query + ' AND openfda.product_type:"PRESCRIPTION" AND openfda.route:"ORAL" AND _exists_:mechanism_of_action', limit=10, sort="effective_time:desc").get("results", []))
                # labels named exactly after the ingredient, not after a mixture
                exact = " ".join(f'openfda.generic_name.exact:"{w}"' for w in (words[0].upper(), words[0].title(), words[0].lower(), words[0].capitalize()))
                found += only_these(self._fda(search=exact, limit=20, sort="effective_time:desc").get("results", []))
            if not found:
                found = only_these(self._fda(search=query, limit=40, sort="effective_time:desc").get("results", []))
            if found:
                break

        def score(label):
            fda = label.get("openfda", {})
            generic = " ".join(fda.get("generic_name", [])).lower()
            names = " ".join(fda.get("brand_name", [])).lower()
            return (
                "your child" not in " ".join(label.get("warnings", [])).lower(),
                not re.search(r"\b(kids?|child|children|childrens|infants?|junior|pediatric|baby)\b", names.replace("'", "")),
                generic.strip() == words[0].lower() if len(words) == 1 else all(w.lower() in generic for w in words),
                "ORAL" in fda.get("route", []),
                "drug_interactions" in label,
                "mechanism_of_action" in label,
                len(label),
            )

        return max(found, key=score) if found else None

    def profile(self, rxcui: str) -> dict:
        if not re.fullmatch(r"\d{1,10}", rxcui):
            raise Problem(404, "No such medicine.")
        props = self._rx(f"rxcui/{rxcui}/properties.json").get("properties")
        if not props:
            raise Problem(404, "No such medicine.")
        ingredients = [c["name"] for c in self._related(rxcui, "IN").get("IN", [])] or [props["name"]]
        first = self._related(rxcui, "IN").get("IN", [{"rxcui": rxcui}])[0]["rxcui"]
        related = self._related(first, "BN", "SCD")
        products = [c["name"] for c in related.get("SCD", [])]
        if len(ingredients) == 1:
            products = [p for p in products if " / " not in p]
        label = self.label(ingredients)
        fda = (label or {}).get("openfda", {})
        sections = []
        for key, heading, fields in SECTIONS:
            if label and (body := text_of(label, fields)):
                sections.append({"key": key, "heading": heading, "text": body[:6000], "cut": len(body) > 6000})
        source = None
        if label:
            date = label.get("effective_time", "")
            source = {
                "title": f"US FDA label: {', '.join(fda.get('brand_name', [])[:1] or ingredients)}",
                "url": DAILYMED + label.get("set_id", ""),
                "date": f"{date[:4]}-{date[4:6]}-{date[6:]}" if len(date) == 8 else "",
                "publisher": "DailyMed, US National Library of Medicine",
            }
        patient = self.sources.json(
            "MedlinePlus", "https://connect.medlineplus.gov/service",
            {"mainSearchCriteria.v.cs": "2.16.840.1.113883.6.88", "mainSearchCriteria.v.c": rxcui, "knowledgeResponseType": "application/json"},
        ).get("feed", {}).get("entry", [])
        return {
            "rxcui": rxcui,
            "name": props["name"],
            "indian_name": INDIAN_NAME.get(props["name"].lower()),
            "ingredients": ingredients,
            "classes": self.classes(first),
            "brands": sorted({c["name"] for c in related.get("BN", [])}),
            "products": sorted(products)[:60],
            "manufacturer": fda.get("manufacturer_name", [None])[0],
            "sections": sections,
            "source": source,
            "links": [{"title": e["title"]["_value"], "url": e["link"][0]["href"]} for e in patient[:3]],
            "india": {"status": "Not verified. This app has no verified Indian approval, brand or availability data. "
                                "Indian strengths, brands and label advice can differ from what is shown here.", "links": INDIA},
        }

    # --- search
    def composition(self, parts: list[str]) -> dict:
        """Each ingredient named on an Indian strip, looked up on its own."""
        results, missed = [], []
        for part in parts:
            found = self.identify(part)
            if not found:
                missed.append(part)
                continue
            for c in self._related(found["rxcui"], "IN").get("IN", []) or [{"rxcui": found["rxcui"], "name": found["name"]}]:
                if c["rxcui"] not in (r["rxcui"] for r in results):
                    results.append({"rxcui": c["rxcui"], "name": shown(c["name"]), "note": "from the composition on your pack"})
        return {"results": results, "suggestions": [], "missed": missed, "page": 1, "more": False, "source": "RxNorm, US National Library of Medicine"}

    def search(self, query: str, by: str = "name", page: int = 1) -> dict:
        if by == "name" and isinstance(query, str) and looks_like_composition(query):
            parts = from_composition(query[:300])
            if parts:
                return self.composition(parts)
        query = clean(query)
        if by == "name":
            parts = brands.lookup(query)
            if parts:  # a common Indian brand: look up what it usually contains, and say that this is only usual
                out = self.composition(parts)
                for r in out["results"]:
                    r["note"] = f"{query} usually contains this. Check the composition printed on your strip."
                out["brand"] = query
                out["source"] = "Common brand list written by MediQora (not an official source), then RxNorm, US National Library of Medicine"
                return out
            found = self.identify(query)
            results = []
            if found:
                what = found["type"] + (f" containing {', '.join(found['ingredients'])}" if found["type"] != "ingredient" else "")
                results = [{"rxcui": found["rxcui"], "name": shown(found["name"]), "note": what}]
                if found["type"] != "ingredient":
                    results += [{"rxcui": c["rxcui"], "name": shown(c["name"]), "note": "active ingredient"} for c in self._related(found["rxcui"], "IN").get("IN", [])]
            return {"results": results, "suggestions": [] if found else self.suggestions(query), "page": 1, "more": False, "source": "RxNorm, US National Library of Medicine"}
        field = {"class": "openfda.pharm_class_epc", "condition": "indications_and_usage"}.get(by)
        if field is None:
            raise Problem(400, "Search by name, class or condition.")
        counted = self._fda(search=f'{field}:"{query}"', count="openfda.substance_name.exact", limit=200).get("results", [])
        start = (max(page, 1) - 1) * 20
        results = [{"rxcui": None, "name": INDIAN_NAME.get(c["term"].lower(), c["term"].lower()), "note": f"{c['count']} labels mention it"} for c in counted[start : start + 20]]
        return {"results": results, "suggestions": [], "page": page, "more": len(counted) > start + 20, "source": "US FDA labels (openFDA)"}
