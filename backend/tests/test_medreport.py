"""The medicine report, the medicine-scoped question and the brand resolver, with a fake label and a fake AI."""

import json

import pytest

from fake_ai import service
from test_knowledge import LABELS, client, fake_get  # noqa: F401  (client is a fixture)
from test_api import setup  # noqa: F401

FULL = {
    **LABELS["warfarin"],
    "indications_and_usage": ["Warfarin is used to prevent blood clots."],
    "mechanism_of_action": ["It reduces the blood's ability to clot."],
    "adverse_reactions": ["Bleeding is the most common adverse reaction."],
    "warnings": ["Serious bleeding can happen. Stop and get medical help for black stools."],
    "dosage_and_administration": ["Dosing is individualised by blood test."],
    "storage_and_handling": ["Store at room temperature."],
}


def answer(**over):
    base = {
        "summary": "Warfarin is used to prevent blood clots.",
        "uses": {"conditions": ["Preventing blood clots."], "symptoms": []},
        "how": {"simple": "It makes blood clot less easily.", "inside_body": ["It reduces the blood's ability to clot."]},
        "side_effects": {"common": ["Bleeding."], "less_common": [], "serious": ["Serious bleeding can happen."], "urgent": ["Black stools: get medical help."]},
        "precautions": {"conditions": [], "allergies": [], "pregnancy_breastfeeding": [], "age": [], "liver_kidney": []},
        "interactions": {"medicines": [{"with": "Aspirin", "why": "More risk of bleeding."}], "warnings": []},
        "storage": ["Store at room temperature."],
        "faqs": [{"question": "What is it for?", "answer": "Preventing blood clots."}],
    }
    return {**base, **over}


class Model:
    name = "fake"

    def __init__(self, report=None, brand=None):
        self.seen, self.report, self.brand = [], report or answer(), brand or {"ingredients": ["warfarin", "notadrug"], "sure": "yes"}

    def generate(self, system, prompt, schema):
        self.seen.append(prompt)
        payload = json.loads(prompt.split("\n\nYour last answer")[0])
        if "brand" in payload:
            return json.dumps(self.brand)
        if "question" in payload:
            return json.dumps({"points": [{"text": "Bleeding is the most common adverse reaction.", "sections": ["side_effects"]}], "not_covered": [], "enough": "yes"})
        return json.dumps(self.report)


@pytest.fixture
def full(monkeypatch):
    monkeypatch.setitem(LABELS, "warfarin", FULL)


@pytest.fixture(autouse=True)
def patient_pages(monkeypatch):
    """The shared fake has no MedlinePlus page: answer it with "none", as the real service does for most medicines."""
    import test_knowledge
    original = test_knowledge.fake_get
    monkeypatch.setattr(test_knowledge, "fake_get", lambda url, timeout: json.dumps({"feed": {"entry": []}}) if "medlineplus" in url else original(url, timeout))


def test_the_report_is_made_from_the_label_with_sources_and_emergency_number(client, setup, full):
    model = Model()
    setup[0].ai = service(model)
    path, body = "/api/medicines/1/report", {"lang": "en"}
    assert client("POST", path, body)[0] == 403  # nothing goes to an AI without a yes
    first = client("POST", path, {**body, "allow_ai": True})
    again = client("POST", path, {**body, "allow_ai": True})
    assert first[0] == 200 and first == again and len(model.seen) == 1  # the same label is written up once
    out = first[1]
    assert "112" in out["emergency"] and out["facts"]["jurisdiction"].startswith("United States")
    assert out["facts"]["source"]["date"] == "2026-01-01" and out["facts"]["ingredients"] == ["warfarin"]
    assert out["facts"]["dosing"]["text"] == "Dosing is individualised by blood test."  # label text, not written by AI
    assert [r["key"] for r in out["references"]["side_effects"]] == ["side_effects", "warnings"]
    assert out["references"]["storage"][0]["key"] == "storage"
    assert "not medical advice" in out["note"] and "US label is not proof" in out["note"]
    assert "label_sections" in json.loads(model.seen[0].split("\n\nYour last answer")[0])


def test_a_report_never_states_a_dose_or_a_number_the_label_lacks(client, setup, full):
    for bad in (answer(summary="Take 5 mg every day."), answer(faqs=[{"question": "How much?", "answer": "Up to 40 percent."}])):
        setup[0].ai = service(Model(report=bad))
        assert client("POST", "/api/medicines/1/report", {"allow_ai": True})[0] == 502


def test_no_label_means_no_report(client, setup):
    setup[0].ai = service(model := Model())
    status, out = client("POST", "/api/medicines/3/report", {"allow_ai": True})  # biotin has no label sections
    assert status == 404 and "verified information" in out["error"] and model.seen == []


def test_a_question_is_answered_only_from_this_label(client, setup, full):
    setup[0].ai = service(model := Model())
    path = "/api/medicines/1/ask"
    assert client("POST", path, {"question": "What are the side effects?"})[0] == 403
    status, out = client("POST", path, {"question": "What are the side effects?", "allow_ai": True})
    assert status == 200 and out["points"][0]["sections"] == ["side_effects"] and out["used"][0]["heading"].startswith("Side effects")
    assert "112" in out["emergency"] and "ask your doctor" in out["note"].lower()
    assert client("POST", path, {"question": "x", "allow_ai": True})[0] == 400


def test_an_unlisted_brand_is_a_guess_and_only_real_ingredients_are_kept(client, setup):
    setup[0].ai = service(Model())
    status, out = client("POST", "/api/medicines/resolve", {"name": "Marevan", "allow_ai": True})
    assert status == 200 and [i["name"] for i in out["ingredients"]] == ["warfarin"] and out["unconfirmed"] == ["notadrug"]
    assert out["sure"] is False and "AI guess" in out["note"]


def test_the_new_routes_need_a_signed_in_person(setup):
    from test_api import Client
    anonymous = Client(setup[0])
    for path in ("/api/medicines/1/report", "/api/medicines/1/ask", "/api/medicines/resolve"):
        assert anonymous("POST", path, {})[0] == 401, path
