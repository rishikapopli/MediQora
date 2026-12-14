"""The API end to end, called in-process. All people and reports are invented."""

import io
import json
from pathlib import Path

import pytest
from reportlab.pdfgen import canvas

from mediqora import ai
from mediqora.api import Api
from mediqora.store import Store

ORIGIN = "http://localhost:5173"


class Client:
    def __init__(self, app):
        self.app, self.cookie, self.headers = app, "", {}

    def __call__(self, method, path, body=None, content_type="application/json", origin=ORIGIN, ip="10.0.0.1"):
        data = body if isinstance(body, bytes) else json.dumps(body).encode() if body is not None else b""
        environ = {
            "REQUEST_METHOD": method, "PATH_INFO": path.partition("?")[0], "REMOTE_ADDR": ip, "HTTP_COOKIE": self.cookie,
            "CONTENT_TYPE": content_type, "CONTENT_LENGTH": str(len(data)), "wsgi.input": io.BytesIO(data),
            "QUERY_STRING": path.partition("?")[2],
        }
        if origin:
            environ["HTTP_ORIGIN"] = origin
        result = {}

        def start(status, headers):
            result["status"], self.headers = int(status.split()[0]), dict(headers)

        raw = b"".join(self.app(environ, start))
        out = json.loads(raw) if self.headers["Content-Type"].startswith("application/json") else raw
        if "Set-Cookie" in self.headers:
            self.cookie = self.headers["Set-Cookie"].split(";")[0]
        return result["status"], out


@pytest.fixture
def setup(tmp_path):
    sent = {}
    store = Store(tmp_path / "data")
    app = Api(store, lambda phone, code: sent.__setitem__(phone, code), (ORIGIN,), service=ai.Service([]))
    return app, store, sent


def signed_in(setup, phone="9000000001", name="Asha", ip="10.0.0.1"):
    app, _, sent = setup
    client = Client(app)
    assert client("POST", "/api/auth/code", {"phone": phone}, ip=ip)[0] == 200
    status, _ = client("POST", "/api/auth/verify", {"phone": phone, "code": sent[phone], "name": name, "consent": True}, ip=ip)
    assert status == 200
    return client


def pdf() -> bytes:
    out = io.BytesIO()
    page = canvas.Canvas(out)
    for i, line in enumerate(["Patient Name : Mrs. Ananya Verma", "Report Date : 14/11/2026", "TSH   6.80   uIU/mL   0.40 - 4.50"]):
        page.drawString(50, 750 - 20 * i, line)
    page.save()
    return out.getvalue()


def test_sign_up_needs_consent_and_hides_the_number(setup):
    app, _, sent = setup
    client = Client(app)
    client("POST", "/api/auth/code", {"phone": "9000000001"})
    body = {"phone": "9000000001", "code": sent["9000000001"], "name": "Asha"}
    assert client("POST", "/api/auth/verify", body)[0] == 409
    status, me = client("POST", "/api/auth/verify", {**body, "consent": True})
    assert status == 200 and me["phone"] == "+91 ••••• ••001"
    cookie = client.headers["Set-Cookie"]
    assert "HttpOnly" in cookie and "SameSite=Strict" in cookie and "Secure" in cookie
    assert client("POST", "/api/auth/verify", body)[0] == 401  # a code works once


def test_guessing_a_code_is_stopped(setup):
    app, _, sent = setup
    client = Client(app)
    client("POST", "/api/auth/code", {"phone": "9000000001"})
    real = sent["9000000001"]
    for _ in range(5):
        assert client("POST", "/api/auth/verify", {"phone": "9000000001", "code": "000000" if real != "000000" else "111111"})[0] == 401
    assert client("POST", "/api/auth/verify", {"phone": "9000000001", "code": real, "name": "A", "consent": True})[0] == 401


def test_codes_are_rate_limited(setup):
    client = Client(setup[0])
    assert client("POST", "/api/auth/code", {"phone": "9000000001"})[0] == 200
    assert client("POST", "/api/auth/code", {"phone": "9000000001"})[0] == 429
    assert client("POST", "/api/auth/code", {"phone": "12345"})[0] == 400


def test_report_is_read_and_stored_encrypted(setup):
    _, store, _ = setup
    client = signed_in(setup)
    status, report = client("POST", "/api/reports", pdf(), "application/pdf")
    assert status == 200
    assert report["report_date"] == "2026-11-14"
    assert report["results"][0]["test"] == "TSH" and report["results"][0]["value"] == 6.8
    assert client("GET", f"/api/reports/{report['id']}")[1] == report
    on_disk = b"".join(p.read_bytes() for p in Path(store.root).rglob("*") if p.is_file() and p.name != "key")
    for secret in (b"Ananya", b"Asha", b"9000000001", b"TSH", b"%PDF"):
        assert secret not in on_disk
    assert not list(store.tmp.iterdir())


def test_one_person_cannot_reach_anothers_report(setup):
    owner = signed_in(setup)
    report_id = owner("POST", "/api/reports", pdf(), "application/pdf")[1]["id"]
    other = signed_in(setup, "9000000002", "Bela", "10.0.0.2")
    assert other("GET", f"/api/reports/{report_id}")[0] == 404
    assert other("DELETE", f"/api/reports/{report_id}")[0] == 404
    assert other("GET", "/api/reports")[1] == {"reports": []}
    assert owner("GET", f"/api/reports/{report_id}")[0] == 200


def test_report_date_can_be_set(setup):
    client = signed_in(setup)
    report_id = client("POST", "/api/reports", pdf(), "application/pdf")[1]["id"]
    assert client("PATCH", f"/api/reports/{report_id}", {"report_date": "2026-03-12"})[1]["report_date"] == "2026-03-12"
    assert client("PATCH", f"/api/reports/{report_id}", {"report_date": "2999-01-01"})[0] == 400


def test_bad_uploads_are_refused(setup):
    client = signed_in(setup)
    assert client("POST", "/api/reports", b"MZ not a pdf", "application/pdf")[0] == 422
    assert client("POST", "/api/reports", b"hello", "text/plain")[0] == 415
    assert client("POST", "/api/reports", b"0" * (10 * 1024 * 1024 + 1), "application/pdf")[0] == 413
    assert Client(setup[0])("POST", "/api/reports", pdf(), "application/pdf")[0] == 401


def test_other_sites_are_refused(setup):
    client = signed_in(setup)
    assert client("POST", "/api/auth/logout", origin="https://evil.example")[0] == 403
    assert client("PUT", "/api/questions", {"questions": []}, content_type="text/plain")[0] == 415


def test_questions_export_logout_and_delete(setup):
    _, store, _ = setup
    client = signed_in(setup)
    client("POST", "/api/reports", pdf(), "application/pdf")
    assert client("PUT", "/api/questions", {"questions": ["When should I retest?"]})[0] == 200
    assert client("PATCH", "/api/me", {"lang": "pa"})[1]["lang"] == "pa"
    export = client("GET", "/api/me/export")[1]
    assert export["questions"] == ["When should I retest?"] and len(export["reports"]) == 1
    assert client("DELETE", "/api/me", {})[0] == 400
    assert client("DELETE", "/api/me", {"confirm": "delete my account"})[0] == 200
    assert client("GET", "/api/me")[0] == 401
    assert not list(store.files.iterdir())
    with store.db() as db:
        for table in ("users", "sessions", "reports", "codes"):
            assert db.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0] == 0
