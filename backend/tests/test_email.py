"""Signing in with an email address."""

import smtplib

import pytest

from mediqora import ai, auth, mailer
from mediqora.api import Api
from mediqora.errors import Problem
from mediqora.store import Store

from test_api import ORIGIN, Client


@pytest.fixture
def setup(tmp_path):
    texts, mails = {}, {}
    store = Store(tmp_path / "data")
    app = Api(store, lambda phone, code: texts.__setitem__(phone, code), (ORIGIN,), service=ai.Service([]),
              deliver_email=lambda address, code: mails.__setitem__(address, code))
    return app, store, texts, mails


def test_an_email_account_signs_up_and_back_in(setup):
    app, store, _, mails = setup
    client = Client(app)
    assert client("POST", "/api/auth/code", {"email": "  Asha@Example.com "}, ip="10.0.0.1")[0] == 200
    code = mails["asha@example.com"]  # the address is lower-cased and trimmed
    assert client("POST", "/api/auth/verify", {"email": "asha@example.com", "code": code}, ip="10.0.0.1")[0] == 409  # no account yet
    status, me = client("POST", "/api/auth/verify", {"email": "asha@example.com", "code": code, "name": "Asha", "consent": True, "mobile": "9000000009"}, ip="10.0.0.1")
    assert status == 200 and me["via"] == "email" and me["contact"] == "a•••@example.com" and me["phone"] == ""
    assert me["mobile"].endswith("009") and me["mobile_verified"] is False
    assert client("GET", "/api/me")[1]["name"] == "Asha"
    # signing in again finds the same account (the 30-second gap between codes is cleared for the test)
    with store.db() as db:
        db.execute("DELETE FROM hits")
    client("POST", "/api/auth/code", {"email": "asha@example.com"}, ip="10.0.0.2")
    again = Client(app)
    assert again("POST", "/api/auth/verify", {"email": "asha@example.com", "code": mails["asha@example.com"]}, ip="10.0.0.2")[1]["name"] == "Asha"


def test_an_email_and_a_mobile_number_are_separate_accounts(setup):
    app, _, texts, mails = setup
    a, b = Client(app), Client(app)
    a("POST", "/api/auth/code", {"email": "x@example.com"}, ip="10.0.0.1")
    a("POST", "/api/auth/verify", {"email": "x@example.com", "code": mails["x@example.com"], "name": "Mail", "consent": True, "mobile": "9000000002"}, ip="10.0.0.1")
    b("POST", "/api/auth/code", {"phone": "9000000001"}, ip="10.0.0.2")
    status, me = b("POST", "/api/auth/verify", {"phone": "9000000001", "code": texts["9000000001"], "name": "Text", "consent": True}, ip="10.0.0.2")
    assert status == 200 and me["via"] == "phone" and me["phone"].startswith("+91") and me["contact"] == me["phone"]
    assert a("GET", "/api/me")[1]["name"] == "Mail"


def test_a_code_for_one_address_does_not_open_another(setup):
    app, _, _, mails = setup
    client = Client(app)
    client("POST", "/api/auth/code", {"email": "one@example.com"}, ip="10.0.0.1")
    status, _ = client("POST", "/api/auth/verify", {"email": "two@example.com", "code": mails["one@example.com"], "name": "X", "consent": True, "mobile": "9000000003"}, ip="10.0.0.1")
    assert status == 401


def test_bad_addresses_are_refused_and_codes_are_rate_limited(setup):
    app, _, _, _ = setup
    client = Client(app)
    for bad in ("nope", "a@b", "a b@example.com", "a@example.com\nBcc: x@y.com", "", "x" * 300 + "@example.com"):
        assert client("POST", "/api/auth/code", {"email": bad}, ip="10.0.0.1")[0] == 400, bad
    assert client("POST", "/api/auth/code", {"email": "limit@example.com"}, ip="10.0.0.1")[0] == 200
    assert client("POST", "/api/auth/code", {"email": "limit@example.com"}, ip="10.0.0.1")[0] == 429  # one per 30 seconds


def test_email_is_refused_when_it_is_not_set_up_and_status_says_so(tmp_path):
    app = Api(Store(tmp_path / "d"), lambda *a: None, (ORIGIN,), service=ai.Service([]))
    client = Client(app)
    assert client("GET", "/api/status")[1]["email"] == "off"
    status, out = client("POST", "/api/auth/code", {"email": "a@example.com"})
    assert status == 400 and "not set up" in out["error"]


def test_the_email_has_the_code_and_a_safe_header():
    mail = mailer.message("MediQora <no-reply@example.com>", "a@example.com", "123456")
    assert "123456" in mail["Subject"] and "123456" in mail.get_content() and mail["To"] == "a@example.com"
    with pytest.raises(ValueError):
        mailer.message("x@example.com", "a@example.com\nBcc: b@example.com", "1")  # header injection is refused by the library


def test_smtp_failure_is_a_calm_error_that_hides_the_address(caplog):
    class Broken:
        def __enter__(self): raise smtplib.SMTPConnectError(421, "down")
        def __exit__(self, *a): return False

    deliver = mailer.smtp("smtp.example.com", 587, "u", "p", "me@example.com", connect=lambda: Broken())
    with pytest.raises(Problem) as caught:
        deliver("private@example.com", "123456")
    assert caught.value.status == 503
    assert "private@example.com" not in caplog.text and "123456" not in caplog.text


def test_environment_choices(monkeypatch):
    monkeypatch.delenv("MEDIQORA_EMAIL", raising=False)
    assert mailer.from_environment(True) is None
    monkeypatch.setenv("MEDIQORA_EMAIL", "console")
    assert mailer.from_environment(False) is mailer.console
    with pytest.raises(SystemExit):
        mailer.from_environment(True)  # codes must not go into a production log
    monkeypatch.setenv("MEDIQORA_EMAIL", "smtp")
    with pytest.raises(SystemExit):
        mailer.from_environment(True)  # host, user, password and sender are needed


def test_an_email_account_needs_a_mobile_number_which_is_only_a_record(setup):
    app, _, texts, mails = setup
    client = Client(app)
    client("POST", "/api/auth/code", {"email": "m@example.com"}, ip="10.0.0.1")
    code = mails["m@example.com"]
    base = {"email": "m@example.com", "code": code, "name": "M", "consent": True}
    assert client("POST", "/api/auth/verify", base, ip="10.0.0.1")[0] == 400  # no number
    assert client("POST", "/api/auth/verify", {**base, "mobile": "12345"}, ip="10.0.0.1")[0] == 400  # not a valid number
    assert client("POST", "/api/auth/verify", {**base, "mobile": "9000000004"}, ip="10.0.0.1")[0] == 200
    assert not texts  # nothing was sent to the number
    client("PATCH", "/api/me", {"mobile": "9000000005"})
    assert client("GET", "/api/me")[1]["mobile"].endswith("005")
    # the number is not a way in: a code for it creates a different, separate account
    other = Client(app)
    other("POST", "/api/auth/code", {"phone": "9000000005"}, ip="10.0.0.2")
    status, me = other("POST", "/api/auth/verify", {"phone": "9000000005", "code": texts["9000000005"], "name": "Other", "consent": True}, ip="10.0.0.2")
    assert status == 200 and me["name"] == "Other"
