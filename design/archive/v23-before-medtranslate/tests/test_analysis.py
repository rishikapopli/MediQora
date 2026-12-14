import io
import json
from types import SimpleNamespace

import pytest
from reportlab.pdfgen import canvas

from mediqora import analyse, explain
from mediqora.errors import Problem
from mediqora.parse import parse_row

from test_api import setup, signed_in  # noqa: F401  (setup is a fixture)


def pdf(date: str, tsh: str, ferritin: str) -> bytes:
    out = io.BytesIO()
    page = canvas.Canvas(out)
    lines = ["Patient Name : Mrs. Ananya Verma", "Age / Sex : 41 Years / Female", f"Report Date : {date}",
             f"TSH   {tsh}   uIU/mL   0.40 - 4.50", f"Serum Ferritin   {ferritin}   ng/mL   15 - 150"]
    for i, line in enumerate(lines):
        page.drawString(50, 750 - 20 * i, line)
    page.save()
    return out.getvalue()


class FakeClaude:
    """Stands in for the API: records what would be sent and answers from a template."""

    def __init__(self, extra="", stop="end_turn"):
        self.requests, self.extra, self.stop = [], extra, stop
        self.beta = SimpleNamespace(messages=SimpleNamespace(create=self.create))

    def create(self, **request):
        self.requests.append(request)
        tests = request["output_config"]["format"]["schema"]["properties"]["results"]["items"]["properties"]["test"]["enum"]
        answer = {"summary": "Summary. " + self.extra, "questions": ["What next?"],
                  "results": [{"test": t, "explanation": f"About {t}."} for t in tests]}
        return SimpleNamespace(stop_reason=self.stop, content=[SimpleNamespace(type="text", text=json.dumps(answer))])


def add(client, date, tsh, ferritin):
    return client("POST", "/api/reports", pdf(date, tsh, ferritin), "application/pdf")[1]["id"]


def test_analysis_flags_and_compares_with_the_earlier_report(setup):
    client = signed_in(setup)
    add(client, "12/03/2026", "2.40", "31")
    newest = add(client, "14/11/2026", "6.80", "22")
    found = client("GET", f"/api/reports/{newest}/analysis")[1]
    tsh = next(r for r in found["results"] if r["test"] == "TSH")
    assert tsh["status"] == "high" and tsh["change"] == {"previous": 2.4, "difference": 4.4, "direction": "up", "previous_status": "in_range"}
    assert found["counts"]["high"] == 1 and found["counts"]["in_range"] == 1
    assert any("TSH is above" in q for q in found["questions"])
    assert [p["value"] for p in client("GET", "/api/trends")[1]["tests"]["Ferritin"]] == [31, 22]


def test_an_uncertain_value_is_never_called_high_until_confirmed(setup):
    client = signed_in(setup)
    report = add(client, "14/11/2026", "68", "22")  # looks like a lost decimal point
    found = client("GET", f"/api/reports/{report}/analysis")[1]
    assert next(r for r in found["results"] if r["test"] == "TSH")["status"] == "check"
    assert client("PATCH", f"/api/reports/{report}", {"results": [{"test": "TSH", "value": 6.8}]})[0] == 200
    found = client("GET", f"/api/reports/{report}/analysis")[1]
    assert next(r for r in found["results"] if r["test"] == "TSH")["status"] == "high"


def test_only_masked_values_reach_the_ai_and_need_permission(setup):
    app = setup[0]
    app.ai = fake = FakeClaude()
    client = signed_in(setup)
    report = add(client, "14/11/2026", "6.80", "22")
    assert client("POST", f"/api/reports/{report}/explain", {"lang": "en"})[0] == 403
    status, out = client("POST", f"/api/reports/{report}/explain", {"lang": "en", "allow_ai": True})
    assert status == 200 and {r["test"] for r in out["results"]} == {"TSH", "Ferritin"}
    sent = json.dumps(fake.requests[0]["messages"]) + fake.requests[0]["system"]
    for secret in ("Ananya", "Verma", "Asha", "9000000001", "2026"):
        assert secret not in sent
    assert client("POST", f"/api/reports/{report}/explain", {"lang": "en"})[1] == out  # kept, not sent again
    assert len(fake.requests) == 1


@pytest.mark.parametrize("fake", [FakeClaude("Take 50 mg daily."), FakeClaude("Normal is 9.9."), FakeClaude(stop="refusal")])
def test_unsafe_or_cut_off_answers_are_not_shown(fake):
    rows = [{**vars(parse_row("TSH 6.80 µIU/mL 0.40 - 4.50")), "needs_check": False}]
    with pytest.raises(Problem) as caught:
        explain.explain(analyse.analyse({"results": rows}), 41, "female", "en", fake)
    assert caught.value.status == 502
