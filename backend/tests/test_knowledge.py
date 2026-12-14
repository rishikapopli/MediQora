"""Glossary, medicines, interactions, research, sourced answers and saved items, without the network."""

import json
import urllib.error
import urllib.parse

import pytest

from mediqora import glossary, rag, research
from mediqora.sources import Sources

from fake_ai import service
from test_api import Client, setup, signed_in  # noqa: F401
from test_analysis import add, document

LABELS = {
    "warfarin": {"set_id": "w1", "effective_time": "20260101", "openfda": {"substance_name": ["WARFARIN"], "generic_name": ["warfarin"]},
                 "drug_interactions": ["Aspirin and other NSAID medicines increase the risk of bleeding."]},
    "aspirin": {"set_id": "a1", "effective_time": "20260101", "openfda": {"substance_name": ["ASPIRIN"], "generic_name": ["aspirin"]},
                "warnings": ["Do not use with other pain relievers • alcohol raises the risk of bleeding"]},
    "biotin": {"set_id": "b1", "effective_time": "20260101", "openfda": {"substance_name": ["BIOTIN"], "generic_name": ["biotin"]}},
}
IDS = {"warfarin": "1", "aspirin": "2", "biotin": "3"}
PAPER = """<PubmedArticleSet><PubmedArticle><MedlineCitation><PMID>111</PMID><Article>
<Journal><Title>A Journal</Title><JournalIssue><PubDate><Year>2024</Year><Month>Jun</Month></PubDate></JournalIssue></Journal>
<ArticleTitle>A review of things</ArticleTitle><Abstract><AbstractText Label="CONCLUSIONS">It may help.</AbstractText></Abstract>
<PublicationTypeList><PublicationType>Systematic Review</PublicationType></PublicationTypeList></Article></MedlineCitation>
<PubmedData><ArticleIdList><ArticleId IdType="doi">10.1/x</ArticleId></ArticleIdList></PubmedData></PubmedArticle></PubmedArticleSet>"""
PAGE = """<h1>Ferritin Blood Test</h1><section><div class="mp-content"><h2>What is a ferritin blood test?</h2><p>It measures stored iron.</p></div></section>
<section><div class="mp-content"><h2>References</h2><ol><li>A reference.</li></ol></div></section>Last updated March 18, 2025"""


def fake_get(url, timeout):
    parts = urllib.parse.urlsplit(url)
    q = {k: v[0] for k, v in urllib.parse.parse_qs(parts.query).items()}
    path = parts.path
    if "rxcui.json" in path:
        found = IDS.get(q["name"].lower())
        return json.dumps({"idGroup": {"rxnormId": [found]} if found else {}})
    if "spellingsuggestions" in path:
        return json.dumps({"suggestionGroup": {"suggestionList": {"suggestion": ["merbromin", "warfarin"]}}})
    if path.endswith("properties.json"):
        name = next(n for n, i in IDS.items() if f"/{i}/" in path)
        return json.dumps({"properties": {"name": name, "tty": "IN"}})
    if "related.json" in path:
        name, ident = next((n, i) for n, i in IDS.items() if f"/{i}/" in path)
        return json.dumps({"relatedGroup": {"conceptGroup": [{"tty": "IN", "conceptProperties": [{"rxcui": ident, "name": name}]}]}})
    if "rxclass" in path:
        return "{}"
    if parts.hostname == "api.fda.gov":
        return json.dumps({"results": [label for name, label in LABELS.items() if f'"{name}"' in q["search"].lower()][:1]})
    if "esearch" in path:
        return json.dumps({"esearchresult": {"count": "1", "idlist": ["111"]}})
    if "efetch" in path:
        return PAPER
    if "lab-tests" in path:
        return PAGE
    raise urllib.error.HTTPError(url, 503, "down", None, None)


@pytest.fixture
def client(setup):
    app = setup[0]
    sources = Sources(app.store, fake_get, wait=lambda s: None)
    app.words.sources = app.drugs.sources = app.research.sources = sources
    return signed_in(setup)


def test_glossary_search_in_three_languages_and_with_slips():
    for q in ("haemoglobin", "Hb", "हीमोग्लोबिन", "ਹੀਮੋਗਲੋਬਿਨ", "hemaglobin"):
        assert glossary.search(q)["terms"][0]["id"] == "haemoglobin", q
    assert glossary.search("SGPT")["terms"][0]["id"] == "alt"
    assert len(glossary.search(category="liver")["terms"]) >= 5
    assert glossary.search("zzzzqq")["terms"] == []
    assert len({e["id"] for e in glossary.entries()}) == len(glossary.entries())
    assert all(e["hi"] and e["pa"] and all(e["meaning"].values()) for e in glossary.entries())


def test_profile_comes_from_the_source_page(client):
    status, out = client("GET", "/api/glossary/entry?id=ferritin")
    assert status == 200 and out["profile"]["sections"][0]["paragraphs"] == ["It measures stored iron."]
    assert out["profile"]["source"]["date"] == "March 18, 2025" and out["profile"]["references"] == ["A reference."]
    assert "own report" in out["range_note"]


def test_a_source_that_is_down_is_reported_not_invented(client):
    status, out = client("GET", "/api/glossary/entry?id=asthma")
    assert status == 200 and out["profile"] is None and "did not answer" in out["problem"]
    assert client("GET", "/api/research/trials?q=aspirin")[0] == 502


def test_misspellings_are_offered_never_assumed(client):
    status, out = client("GET", "/api/medicines?q=warfrin")
    assert status == 200 and out["results"] == [] and out["suggestions"][0] == "warfarin"


def test_interactions_quote_the_label_and_never_say_safe(client):
    status, out = client("POST", "/api/interactions", {"medicines": ["warfarin", "aspirin", "biotin", "mystery"]})
    assert status == 200
    pairs = {tuple(sorted(p["between"])): p for p in out["pairs"]}
    assert pairs["aspirin", "warfarin"]["status"] == "known" and "bleeding" in pairs["aspirin", "warfarin"]["evidence"][0]["quote"]
    assert pairs["biotin", "warfarin"]["status"] == "none_found" and "does not show" in pairs["biotin", "warfarin"]["explanation"]
    assert out["unidentified"][0]["name"] == "mystery" and "does not mean" in out["note"]
    aspirin = next(n for n in out["notes"] if n["medicine"] == "aspirin")
    assert "alcohol" in aspirin["food"][0]["quote"] and "severity" not in json.dumps(out["pairs"])


def test_research_shows_the_publication_as_listed(client):
    paper = client("GET", "/api/research/papers?q=iron&type=review")[1]["results"][0]
    assert paper["url"] == "https://pubmed.ncbi.nlm.nih.gov/111/" and paper["date"] == "2024 Jun" and paper["doi"] == "10.1/x"
    assert paper["kind"]["key"] == "review" and paper["summary"] == "It may help."
    assert research.kind_of(["Journal Article"])["key"] == "other"


def test_answers_must_cite_real_sources_and_numbers():
    sources = [{"id": "S1", "title": "t", "text": "Adults have 2 kidneys."}]
    rag.validate_citations({"enough": "yes", "points": [{"text": "There are 2 kidneys.", "sources": ["S1"]}]}, sources, "?")
    for bad in ({"text": "Something.", "sources": []}, {"text": "There are 7.", "sources": ["S1"]}, {"text": "Take 5 mg.", "sources": ["S1"]}):
        with pytest.raises(ValueError):
            rag.validate_citations({"enough": "yes", "points": [bad]}, sources, "?")


def test_ask_needs_permission_and_uses_only_fetched_sources(client, setup):
    seen = []

    class Answerer:
        name = "fake"

        def generate(self, system, prompt, schema):
            seen.append(prompt)
            if "topics" in schema["properties"]:
                return json.dumps({"topics": ["ferritin"], "medicines": []})
            return json.dumps({"points": [{"text": "It measures stored iron.", "sources": ["S1"]}], "not_covered": [], "enough": "yes"})

    setup[0].ai = service(Answerer())
    body = {"question": "I am Mrs. Asha, what is ferritin? 9812345678"}
    assert client("POST", "/api/ask", body)[0] == 403
    status, out = client("POST", "/api/ask", {**body, "allow_ai": True})
    assert status == 200 and out["sources"][0]["url"].endswith("ferritin-blood-test/") and out["sources"][0]["used"]
    assert "9812345678" not in seen[0] and "Asha" not in seen[0]


def test_saved_items_are_private_encrypted_and_removable(client, setup):
    assert client("POST", "/api/library/term", {"ref": "ferritin", "title": "Ferritin"})[0] == 200
    assert client("GET", "/api/library/term")[1]["items"][0]["ref"] == "ferritin"
    other = signed_in(setup, "9000000002", "Ravi", "10.0.0.2")
    assert other("GET", "/api/library/term")[1]["items"] == []
    with setup[1].db() as db:
        assert b"ferritin" not in bytes(db.execute("SELECT data FROM library").fetchone()[0])
    assert client("GET", "/api/me/export")[1]["library"]["term"]
    client("DELETE", "/api/library/term?ref=ferritin")
    assert client("GET", "/api/library/term")[1]["items"] == []
    assert client("GET", "/api/library/nothing")[0] == 404


def test_knowledge_needs_a_sign_in(setup):
    stranger = Client(setup[0])
    for path in ("/api/glossary/entry?id=ferritin", "/api/medicines?q=aspirin", "/api/research/papers?q=iron", "/api/library/term"):
        assert stranger("GET", path)[0] == 401


def test_report_results_link_to_terms_and_patterns(client):
    report = add(client, document(["Haemoglobin   10.1   g/dL   12.0 - 15.5", "MCV   68   fL   80 - 100", "MCH   22   pg   27 - 32"]))["id"]
    out = client("GET", f"/api/reports/{report}/context")[1]
    assert out["links"]["MCV"]["id"] == "mcv" and [x["test"] for x in out["patterns"][0]] == ["Haemoglobin", "MCV", "MCH"]
    assert "not a diagnosis" in out["note"]


def test_a_medicine_name_must_survive_translation(client, setup):
    replies = iter(["यह दवा दर्द कम करती है।", "warfarin दर्द कम करती है।"])

    class Translator:
        name = "fake"

        def generate(self, system, prompt, schema):
            text = next(replies)
            return json.dumps({"summary": "सार", "lines": [{"id": 0, "translation": text, "plain": "आसान बात"}]})

    setup[0].ai = service(Translator())
    status, out = client("POST", "/api/translate", {"text": "Warfarin lowers pain.", "lang": "hi", "names": ["warfarin"], "allow_ai": True})
    assert status == 200 and "warfarin" in out["lines"][0]["translation"]


def test_deleting_the_account_removes_saved_items(client, setup):
    client("POST", "/api/library/medicine", {"ref": "1", "title": "warfarin"})
    assert client("DELETE", "/api/me", {"confirm": "delete my account"})[0] == 200
    with setup[1].db() as db:
        assert db.execute("SELECT COUNT(*) FROM library").fetchone()[0] == 0


def test_composition_and_indian_names_are_understood():
    from mediqora import naming

    assert naming.ingredients("Composition: Paracetamol IP 650mg + Caffeine IP 50 mg") == ["Paracetamol", "Caffeine"]
    assert naming.ingredients("Amlodipine Besilate IP eq. to Amlodipine 5 mg") == ["Amlodipine"]
    assert naming.ingredients("vitamin b12") == ["vitamin b12"] and naming.us_name("Paracetamol") == "acetaminophen"
    assert glossary.search("khoon ki kami")["terms"][0]["id"] == "anaemia"


def test_checker_splits_a_strip_composition(client):
    out = client("POST", "/api/interactions", {"medicines": ["Warfarin IP 5 mg + Aspirin IP 75 mg"]})[1]
    assert [i["name"] for i in out["identified"]] == ["warfarin", "aspirin"] and out["pairs"][0]["status"] == "known"


class Explainer:
    name = "fake"

    def __init__(self):
        self.seen = []

    def generate(self, system, prompt, schema):
        self.seen.append(prompt)
        if "topics" in schema["properties"]:
            return json.dumps({"topics": ["ferritin"], "medicines": ["warfarin", "aspirin"]})
        if "summary" in schema["properties"]:
            return json.dumps({"summary": "It is about stored iron.", "points": [{"heading": "What", "text": "Stored iron."}], "ask_doctor": [], "not_covered": []})
        return json.dumps({"points": [{"heading": "Overall", "text": "Ferritin is 8." if "Ferritin: 8" in prompt else "This lists a medicine.", "sources": ["R"]}], "ask_doctor": ["What next?"], "not_covered": [], "enough": "yes"})


def test_explanations_come_from_the_fetched_source_and_are_reused(client, setup):
    model = Explainer()
    setup[0].ai = service(model)
    body = {"kind": "term", "ref": "ferritin", "lang": "en"}
    assert client("POST", "/api/explain", body)[0] == 403
    first = client("POST", "/api/explain", {**body, "allow_ai": True})
    again = client("POST", "/api/explain", {**body, "allow_ai": True})
    assert first[0] == 200 and first == again and len(model.seen) == 1 and "It measures stored iron." in model.seen[0]
    assert "report" in first[1]["note"]
    assert client("POST", "/api/explain", {"kind": "account", "ref": "1", "allow_ai": True})[0] == 400


def test_a_report_is_analysed_from_its_own_values_and_sources(client, setup):
    model = Explainer()
    setup[0].ai = service(model)
    report = add(client, document(["Patient Name: Sunita Devi", "Ferritin   8   ng/mL   15 - 150"]))["id"]
    path = f"/api/reports/{report}/ask"
    assert client("POST", path, {})[0] == 403
    status, out = client("POST", path, {"allow_ai": True})
    assert status == 200 and out["sources"][0]["id"] == "R" and "Ferritin: 8 ng/mL, lab range 15 to 150, low" in out["sources"][0]["quote"]
    assert "Sunita" not in "".join(model.seen)
    assert client("POST", path, {})[1] == out  # saved, so nothing is sent again
    asked = client("POST", path, {"question": "Is my ferritin low?", "allow_ai": True})[1]
    assert asked["question"] == "Is my ferritin low?"
    stranger = signed_in(setup, "9000000002", "Ravi", "10.0.0.2")
    assert stranger("POST", path, {"allow_ai": True})[0] == 404


def test_a_prescription_looks_up_only_medicines_it_names(client, setup):
    setup[0].ai = service(Explainer())
    report = add(client, document(["Rx", "Tab Warfarin 2 mg once daily"]))["id"]
    out = client("POST", f"/api/reports/{report}/ask", {"allow_ai": True})[1]
    titles = [s["title"] for s in out["sources"]]
    assert "Label: warfarin" in titles and "Label: aspirin" not in titles


def test_report_words_and_medicines_are_in_the_glossary():
    from mediqora import glossary

    def first(q):
        return glossary.search(q)["terms"][0]["id"]

    for word in ("lymphocytes", "monocytes", "eosinophils", "basophils", "HDL", "LDL", "RDW", "PPBS"):
        assert glossary.search(word)["terms"], word
    assert first("lymphocytes") == "lymphocytes" and first("paracetamol") == "med-paracetamol"
    assert first("crocin") == "med-paracetamol"
    links = glossary.for_report([{"test": t, "status": "in_range"} for t in ("Lymphocytes", "HDL Cholesterol", "Total T3", "Chloride")])["links"]
    assert [links[t]["id"] for t in links] == ["lymphocytes", "hdl", "t3", "chloride"]


def test_a_strength_or_form_is_not_part_of_a_medicine_name():
    from mediqora.naming import plain_name

    assert plain_name("paracetamol 650") == plain_name("Tab. paracetamol 500 mg") == "paracetamol"
    assert plain_name("vitamin b12") == "vitamin b12" and plain_name("vitamin d3") == "vitamin d3"
