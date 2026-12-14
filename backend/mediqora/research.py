"""Publications from PubMed and studies from ClinicalTrials.gov, exactly as listed there."""

import re
import xml.etree.ElementTree as ET

from .errors import Problem
from .medicines import clean
from .sources import Sources

EUTILS = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils"
TRIALS = "https://clinicaltrials.gov/api/v2/studies"
PAGE = 8

# First match wins. What each kind of study can and cannot show.
KINDS = [
    ("guideline", "Clinical guideline", {"Practice Guideline", "Guideline"},
     "Recommendations from an expert group.", "It may be written for another country or be out of date."),
    ("review", "Systematic review or meta-analysis", {"Meta-Analysis", "Systematic Review"},
     "A structured look across many studies.", "It is only as good as the studies it includes."),
    ("trial", "Clinical trial", {"Randomized Controlled Trial", "Clinical Trial", "Controlled Clinical Trial", "Clinical Trial, Phase III", "Clinical Trial, Phase II", "Clinical Trial, Phase IV"},
     "A test of a treatment in people, under set conditions.", "One trial, in one group of people, does not settle a question."),
    ("observational", "Observational study", {"Observational Study"},
     "Links seen by watching what happened.", "It cannot show that one thing caused another."),
    ("narrative", "Review article", {"Review"},
     "An author’s overview of a topic.", "Studies may have been chosen selectively."),
    ("case", "Case report", {"Case Reports"},
     "What happened to one or a few people.", "It says little about what happens to most people."),
    ("other", "Research article", set(), "A single published study.", "Its type is not listed, so treat the findings as preliminary."),
]
FILTERS = {
    "guideline": "(Practice Guideline[pt] OR Guideline[pt])", "review": "(Meta-Analysis[pt] OR Systematic Review[pt])",
    "trial": "(Randomized Controlled Trial[pt] OR Clinical Trial[pt])", "observational": "Observational Study[pt]", "": "",
}


def kind_of(types: list[str]) -> dict:
    for key, label, names, shows, limits in KINDS:
        if not names or names & set(types):
            return {"key": key, "label": label, "shows": shows, "limits": limits}


def _inner(element) -> str:
    return " ".join("".join(element.itertext()).split()) if element is not None else ""


class Research:
    def __init__(self, sources: Sources):
        self.sources = sources

    def papers(self, query: str, kind: str = "", page: int = 1, india: bool = False) -> dict:
        query, page = clean(query), min(max(page, 1), 50)
        if kind not in FILTERS:
            raise Problem(400, "Unknown study type.")
        term = f"{query} AND {FILTERS[kind]}" if kind else query
        if india:  # about India, or written from an institution there
            term = f"({term}) AND (India[MeSH Terms] OR India[tiab] OR India[ad])"
        found = self.sources.json("PubMed", f"{EUTILS}/esearch.fcgi", {
            "db": "pubmed", "retmode": "json", "term": term, "sort": "relevance", "retmax": PAGE, "retstart": (page - 1) * PAGE, "tool": "mediqora",
        }).get("esearchresult", {})
        ids = found.get("idlist", [])
        total = int(found.get("count", 0))
        return {"results": self.fetch(ids), "total": total, "page": page, "more": page * PAGE < total, "source": "PubMed, US National Library of Medicine"}

    def fetch(self, ids: list[str]) -> list[dict]:
        if not ids:
            return []
        xml = self.sources.text("PubMed", f"{EUTILS}/efetch.fcgi", {"db": "pubmed", "retmode": "xml", "id": ",".join(ids), "tool": "mediqora"}, missing=None)
        try:
            root = ET.fromstring(xml)
        except ET.ParseError:
            raise Problem(502, "PubMed sent an answer that could not be read.")
        papers = []
        for article in root.findall("PubmedArticle"):
            pmid = article.findtext("MedlineCitation/PMID", "")
            info = article.find("MedlineCitation/Article")
            if info is None or not pmid:
                continue
            parts = [(a.get("Label", ""), _inner(a)) for a in info.findall("Abstract/AbstractText")]
            conclusion = next((t for label, t in parts if re.search(r"(?i)conclu", label)), "")
            abstract = " ".join(f"{label.title()}: {t}" if label else t for label, t in parts)
            date = info.find("Journal/JournalIssue/PubDate")
            when = " ".join(filter(None, [date.findtext(x) for x in ("Year", "Month", "Day")])) or date.findtext("MedlineDate", "") if date is not None else ""
            types = [t.text for t in info.findall("PublicationTypeList/PublicationType") if t.text]
            doi = next((i.text for i in article.findall("PubmedData/ArticleIdList/ArticleId") if i.get("IdType") == "doi"), None)
            last = re.split(r"(?<=[.!?])\s+", abstract)
            papers.append({
                "id": pmid, "title": _inner(info.find("ArticleTitle")), "date": when,
                "journal": info.findtext("Journal/Title", ""), "doi": doi,
                "url": f"https://pubmed.ncbi.nlm.nih.gov/{pmid}/",
                "kind": kind_of(types), "types": types, "abstract": abstract[:5000],
                "summary": conclusion or " ".join(last[-2:]) if abstract else "No abstract is listed for this publication.",
                "summary_is": "The authors’ conclusion" if conclusion else "The end of the authors’ abstract",
                "retracted": "Retracted Publication" in types,
            })
        order = {p: i for i, p in enumerate(ids)}
        return sorted(papers, key=lambda p: order.get(p["id"], 99))

    def trials(self, query: str, india: bool = False, token: str = "") -> dict:
        params = {"query.term": clean(query), "pageSize": PAGE, "countTotal": "true"}
        if india:
            params["query.locn"] = "India"
        if token:
            if not re.fullmatch(r"[\w\-=]{1,200}", token):
                raise Problem(400, "Bad page.")
            params["pageToken"] = token
        data = self.sources.json("ClinicalTrials.gov", TRIALS, params)
        results = [self._study(study) for study in data.get("studies", [])]
        return {"results": results, "total": data.get("totalCount"), "next": data.get("nextPageToken"), "source": "ClinicalTrials.gov"}

    def trial(self, ident: str) -> dict:
        if not re.fullmatch(r"NCT\d{8}", ident):
            raise Problem(404, "No such study.")
        study = self.sources.json("ClinicalTrials.gov", f"{TRIALS}/{ident}")
        if not study.get("protocolSection"):
            raise Problem(404, "No such study.")
        return self._study(study)

    def _study(self, study: dict) -> dict:
        p = study.get("protocolSection", {})
        ident, status, design = p.get("identificationModule", {}), p.get("statusModule", {}), p.get("designModule", {})
        observational = design.get("studyType") == "OBSERVATIONAL"
        return {
            "id": ident.get("nctId"), "title": ident.get("briefTitle"),
            "status": status.get("overallStatus", "").replace("_", " ").capitalize(),
            "start": status.get("startDateStruct", {}).get("date"), "updated": status.get("lastUpdatePostDateStruct", {}).get("date"),
            "type": "Observational study" if observational else "Interventional trial",
            "phases": [x.replace("PHASE", "Phase ") for x in design.get("phases", []) if x != "NA"],
            "has_results": study.get("hasResults", False),
            "conditions": p.get("conditionsModule", {}).get("conditions", [])[:6],
            "summary": p.get("descriptionModule", {}).get("briefSummary", "")[:900],
            "url": f"https://clinicaltrials.gov/study/{ident.get('nctId')}",
            "limits": "A registry entry describes a study plan. " + ("Results are posted on the registry." if study.get("hasResults") else "No results are posted, so it does not show whether anything works."),
        }
