import io
import json

import pytest
from reportlab.pdfgen import canvas

from mediqora import ai, analyse, interpret
from mediqora.errors import Problem
from mediqora.parse import other_rows, parse_row
from mediqora.safety import same_facts

from fake_ai import FakeProvider, service
from test_api import setup, signed_in  # noqa: F401  (setup is a fixture)


def document(lines: list[str]) -> bytes:
    out = io.BytesIO()
    page = canvas.Canvas(out)
    for i, line in enumerate(lines):
        page.drawString(50, 750 - 20 * i, line)
    page.save()
    return out.getvalue()


def pdf(date: str, tsh: str, ferritin: str) -> bytes:
    return document(["Patient Name : Mrs. Ananya Verma", "Age / Sex : 41 Years / Female", f"Report Date : {date}",
                     f"TSH   {tsh}   uIU/mL   0.40 - 4.50", f"Serum Ferritin   {ferritin}   ng/mL   15 - 150"])


NOTE = ["Dr. Meera Iyer", "Patient Name : Mrs. Ananya Verma", "Phone : 9812345678", "Rx",
        "Tab Metformin 500 mg BD after food for 30 days", "Follow-up advised. Repeat HbA1c after 3 months."]


def add(client, content, query=""):
    status, report = client("POST", f"/api/reports{query}", content, "application/pdf")
    assert status == 200, report
    return report


def test_analysis_flags_compares_and_judges_the_trend(setup):
    client = signed_in(setup)
    add(client, pdf("12/03/2026", "2.40", "8"))
    newest = add(client, pdf("14/11/2026", "6.80", "22"))["id"]
    found = client("GET", f"/api/reports/{newest}/analysis")[1]
    tsh, ferritin = (next(r for r in found["results"] if r["test"] == t) for t in ("TSH", "Ferritin"))
    assert tsh["status"] == "high" and tsh["change"]["trend"] == "worsening"
    assert ferritin["change"]["trend"] == "improving" and ferritin["change"]["difference"] == 14
    assert [p["value"] for p in client("GET", "/api/trends")[1]["tests"]["Ferritin"]] == [8, 22]


def test_urgent_values_and_related_results(setup):
    client = signed_in(setup)
    report = add(client, document(["Haemoglobin   6.1   g/dL   12.0 - 15.5", "MCV   68   fL   80 - 100"]))["id"]
    hb = next(r for r in client("GET", f"/api/reports/{report}/analysis")[1]["results"] if r["test"] == "Haemoglobin")
    assert hb["urgent"] and [r["test"] for r in hb["related"]] == ["MCV"] and "Ferritin" in hb["not_on_report"]


def test_an_uncertain_value_is_never_called_high_until_confirmed(setup):
    client = signed_in(setup)
    report = add(client, pdf("14/11/2026", "68", "22"))["id"]  # looks like a lost decimal point
    found = client("GET", f"/api/reports/{report}/analysis")[1]
    assert next(r for r in found["results"] if r["test"] == "TSH")["status"] == "check"
    assert client("PATCH", f"/api/reports/{report}", {"results": [{"test": "TSH", "value": 6.8}]})[0] == 200
    found = client("GET", f"/api/reports/{report}/analysis")[1]
    assert next(r for r in found["results"] if r["test"] == "TSH")["status"] == "high"


def test_tests_we_do_not_know_are_still_listed_but_personal_lines_are_not():
    rows = other_rows("Serum Magnesium    2.6   mg/dL   1.7 - 2.2\nPatient Age    41   Years   1 - 99")
    assert [(r.test, r.value, r.low, r.high) for r in rows] == [("Serum Magnesium", 2.6, 1.7, 2.2)]


def test_every_test_gets_a_card_in_each_language_and_it_is_kept(setup):
    app = setup[0]
    app.ai = service(fake := FakeProvider())
    client = signed_in(setup)
    report = add(client, pdf("14/11/2026", "6.80", "22"), "?pregnant=no")["id"]
    assert client("POST", f"/api/reports/{report}/interpret", {"lang": "en"})[0] == 403
    for lang in ("en", "hi", "pa"):
        status, out = client("POST", f"/api/reports/{report}/interpret", {"lang": lang, "allow_ai": True})
        assert status == 200 and set(out["cards"]) == {"TSH", "Ferritin"} and out["lang"] == lang
        assert client("POST", f"/api/reports/{report}/interpret", {"lang": lang})[1] == out
    assert len(fake.requests) == 3
    sent = json.dumps(fake.requests)
    for secret in ("Ananya", "Verma", "Asha", "9000000001", "2026"):
        assert secret not in sent
    assert fake.requests[0]["payload"]["pregnant"] is False
    assert set(client("GET", "/api/reports")[1]["reports"][0]["ai"]) == {"interpret:en", "interpret:hi", "interpret:pa"}


@pytest.mark.parametrize("extra", ["Take 50 mg daily.", "Normal is 9.9."])
def test_unsafe_answers_are_retried_then_refused(extra):
    rows = [{**vars(parse_row("TSH 6.80 µIU/mL 0.40 - 4.50")), "needs_check": False}]
    provider = FakeProvider(extra)
    with pytest.raises(Problem) as caught:
        interpret.interpret(analyse.analyse({"results": rows}), 41, "female", None, "en", service(provider))
    assert caught.value.status == 502 and len(provider.requests) == 3


def test_a_note_is_kept_translated_and_masked(setup):
    app = setup[0]
    app.ai = service(fake := FakeProvider())
    client = signed_in(setup)
    report = add(client, document(NOTE), "?type=prescription")
    assert report["doc_type"] == "prescription" and report["results"] == [] and "Metformin" in report["text"]
    preview = client("GET", f"/api/reports/{report['id']}/translation-preview")[1]["text"]
    assert "Metformin 500 mg BD" in preview
    for secret in ("Ananya", "Meera", "9812345678"):
        assert secret not in preview
    status, out = client("POST", f"/api/reports/{report['id']}/translate", {"lang": "hi", "allow_ai": True})
    assert status == 200 and any("Metformin 500 mg BD" in line["translation"] for line in out["lines"])
    assert "Ananya" not in json.dumps(fake.requests)


@pytest.mark.parametrize("spoil", [
    lambda a: [x.update(translation=x["translation"].replace("500", "50")) for x in a["lines"]],
    lambda a: [x.update(translation=x["translation"].replace("Metformin 500 mg BD", "दवा 500")) for x in a["lines"]],
    lambda a: a["lines"].pop(),
])
def test_a_translation_that_changes_the_facts_is_never_shown(setup, spoil):
    setup[0].ai = service(FakeProvider(spoil=spoil))
    client = signed_in(setup)
    report = add(client, document(NOTE), "?type=prescription")["id"]
    assert client("POST", f"/api/reports/{report}/translate", {"lang": "hi", "allow_ai": True})[0] == 502
    assert client("GET", "/api/reports")[1]["reports"][0]["ai"] == {}


def test_an_english_copy_is_not_a_translation():
    from mediqora.safety import in_script

    with pytest.raises(ValueError):
        in_script("Tab Metformin 500 mg BD after food", "Tab Metformin 500 mg BD after food", "hi")
    in_script("Tab Metformin 500 mg BD after food", "Tab Metformin 500 mg BD खाने के बाद", "hi")
    in_script("SAMPLE DIAGNOSTICS LAB", "SAMPLE DIAGNOSTICS LAB", "pa")


def test_a_dose_may_be_repeated_but_not_invented():
    from mediqora.safety import no_new_numbers

    no_new_numbers("यह 500 mg की गोली है", {500}, [], "Tab Metformin 500 mg BD")
    with pytest.raises(ValueError):
        no_new_numbers("Take 500 mg daily", {500}, [])


def test_local_digits_count_as_the_same_number():
    same_facts("Sugar 110 mg/dL", "शुगर ११० mg/dL")


def test_speech_file_and_reference_endpoints(setup):
    app = setup[0]
    app.ai = service(FakeProvider())
    client = signed_in(setup)
    content = pdf("14/11/2026", "6.80", "22")
    report = add(client, content)["id"]
    assert client("GET", f"/api/reports/{report}/file")[1] == content
    assert signed_in(setup, "9000000002", "Ravi", "10.0.0.2")("GET", f"/api/reports/{report}/file")[0] == 404
    assert client("POST", "/api/speech", {"text": "नमस्ते"})[0] == 403
    assert client("POST", "/api/speech", {"text": "नमस्ते", "allow_ai": True})[1][:4] == b"RIFF"
    assert len(client("GET", "/api/glossary")[1]["terms"]) == 151


def test_without_a_key_the_app_says_so(setup):
    client = signed_in(setup)
    report = add(client, pdf("14/11/2026", "6.80", "22"))["id"]
    assert client("GET", "/api/status")[1] == {"text": [], "voice": False, "sms": "console"}
    status, out = client("POST", f"/api/reports/{report}/interpret", {"allow_ai": True})
    assert status == 503 and "GEMINI_API_KEY" in out["error"]


def test_gemini_request_shape_retry_and_fallback():
    calls = []

    def post(url, body, headers, timeout):
        calls.append((url, body, headers))
        if len(calls) < 3:
            raise ai.Failed("HTTP 500", retry=True)
        return {"candidates": [{"finishReason": "STOP", "content": {"parts": [{"text": '{"a": "ok"}'}]}}]}

    gemini = ai.Gemini("secret-key", post)
    answer, provider = ai.Service([gemini], wait=lambda s: None).generate("rules", {"x": 1}, ai.obj({"a": ai.TEXT}), lambda a: None)
    assert answer == {"a": "ok"} and provider == "gemini" and len(calls) == 3
    url, body, headers = calls[0]
    assert url.endswith(":generateContent") and "secret-key" not in url and headers == {"x-goog-api-key": "secret-key"}
    assert body["generationConfig"]["responseFormat"]["text"]["mimeType"] == "APPLICATION_JSON"

    def refused(url, body, headers, timeout):
        raise ai.Failed("HTTP 400", retry=False)

    backup = FakeProvider()
    backup.generate = lambda *a: '{"a": "from backup"}'
    answer, provider = ai.Service([ai.Gemini("k", refused), backup]).generate("s", {}, ai.obj({"a": ai.TEXT}), lambda a: None)
    assert provider == "fake" and answer["a"] == "from backup"


INVOICE = ["TAX INVOICE", "Invoice No : 20418", "Bill To : Sharma Traders", "Item   Qty   Rate   Amount",
           "Laptop stand   2   1,200   2,400", "GST 18%   432", "Total payable : 2,832", "Thank you for your business."]
RECIPE = ["Dal tadka", "Ingredients : 1 cup toor dal, 2 tomatoes, 1 tsp cumin, ghee, salt", "Method : pressure cook the dal for 3 whistles."]
DISCHARGE = ["City Hospital", "Discharge Summary", "Patient Name : Mrs. Ananya Verma", "Diagnosis : Viral fever",
             "Consultant : Dr. Meera Iyer", "Advice : rest, plenty of fluids and review after one week."]


@pytest.mark.parametrize("lines", [INVOICE, RECIPE], ids=["invoice", "recipe"])
def test_a_document_that_is_not_medical_is_refused_and_not_kept(setup, lines):
    app = setup[0]
    app.ai = service(fake := FakeProvider())
    client = signed_in(setup)
    for query in ("", "?type=other", "?type=note"):
        status, out = client("POST", f"/api/reports{query}", document(lines), "application/pdf")
        assert status == 422 and "does not look like a medical document" in out["error"]
    assert client("GET", "/api/reports")[1]["reports"] == []
    assert fake.requests == []  # nothing was passed to an AI


def test_a_medical_document_without_known_tests_is_still_accepted(setup):
    client = signed_in(setup)
    assert add(client, document(DISCHARGE))["doc_type"] == "other"
    assert add(client, document(NOTE))["doc_type"] == "prescription"
