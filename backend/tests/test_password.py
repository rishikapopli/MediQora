"""Signing up and logging in with an email address and a password."""

import json

import pytest

from mediqora import ai, auth
from mediqora.api import Api
from mediqora.errors import Problem
from mediqora.store import Store

from test_api import ORIGIN, Client

SIGNUP = {"email": "asha@example.com", "password": "correct horse 9", "name": "Asha", "lang": "en", "mobile": "9000000009", "consent": True}


@pytest.fixture
def setup(tmp_path):
    store = Store(tmp_path / "data")
    return Api(store, None, (ORIGIN,), service=ai.Service([])), store


def test_sign_up_then_log_in_from_another_device(setup):
    app, _ = setup
    a = Client(app)
    status, me = a("POST", "/api/auth/signup", SIGNUP, ip="10.0.0.1")
    assert status == 200 and me["via"] == "email" and me["contact"] == "a•••@example.com" and me["mobile"].endswith("009")
    assert "pw" not in json.dumps(me) and a("GET", "/api/me")[1]["name"] == "Asha"
    b = Client(app)
    status, me = b("POST", "/api/auth/login", {"email": " Asha@Example.com ", "password": "correct horse 9"}, ip="10.0.0.2")
    assert status == 200 and me["name"] == "Asha" and b("GET", "/api/me")[0] == 200


def test_wrong_passwords_and_unknown_emails_get_the_same_answer(setup):
    app, _ = setup
    Client(app)("POST", "/api/auth/signup", SIGNUP, ip="10.0.0.1")
    c = Client(app)
    wrong = c("POST", "/api/auth/login", {"email": "asha@example.com", "password": "nope nope nope"}, ip="10.0.0.2")
    unknown = c("POST", "/api/auth/login", {"email": "who@example.com", "password": "nope nope nope"}, ip="10.0.0.2")
    assert wrong == unknown and wrong[0] == 401
    assert c("GET", "/api/me")[0] == 401


def test_logging_in_is_rate_limited_per_account(setup):
    app, _ = setup
    Client(app)("POST", "/api/auth/signup", SIGNUP, ip="10.0.0.1")
    c = Client(app)
    codes = [c("POST", "/api/auth/login", {"email": "asha@example.com", "password": "guess guess %d" % i}, ip=f"10.0.1.{i}")[0] for i in range(10)]
    assert codes[:8] == [401] * 8 and codes[8:] == [429, 429]
    # even the right password is refused while the account is locked, so guesses cannot be tried forever
    assert c("POST", "/api/auth/login", {"email": "asha@example.com", "password": "correct horse 9"}, ip="10.0.2.1")[0] == 429


def test_sign_up_checks_everything_and_refuses_a_second_account_for_the_same_email(setup):
    app, _ = setup
    c = Client(app)
    for change, text in (({"email": "nope"}, "email"), ({"password": "short"}, "password"), ({"mobile": "123"}, "mobile"),
                         ({"name": ""}, "name"), ({"consent": False}, "agree"), ({"lang": "xx"}, "language")):
        status, out = c("POST", "/api/auth/signup", {**SIGNUP, **change}, ip="10.0.0.1")
        assert status == 400 and text in out["error"].lower(), (change, out)
    assert c("POST", "/api/auth/signup", SIGNUP, ip="10.0.0.1")[0] == 200
    status, out = Client(app)("POST", "/api/auth/signup", {**SIGNUP, "name": "Other"}, ip="10.0.0.3")
    assert status == 409 and "log in" in out["error"].lower()


def test_the_password_is_never_stored_or_exported(setup, tmp_path):
    app, store = setup
    c = Client(app)
    c("POST", "/api/auth/signup", SIGNUP, ip="10.0.0.1")
    assert "correct horse 9" not in json.dumps(c("GET", "/api/me/export")[1])
    assert "pw" not in c("GET", "/api/me/export")[1]["profile"]
    for path in (tmp_path / "data").rglob("*"):
        if path.is_file():
            assert b"correct horse 9" not in path.read_bytes()
    with store.db() as db:
        profile = store.open_json(db.execute("SELECT profile FROM users").fetchone()["profile"], "profile:1")
    assert profile["pw"].startswith("scrypt$") and "correct horse" not in profile["pw"]


def test_change_password(setup):
    app, _ = setup
    a, b = Client(app), Client(app)
    a("POST", "/api/auth/signup", SIGNUP, ip="10.0.0.1")
    b("POST", "/api/auth/login", {"email": "asha@example.com", "password": "correct horse 9"}, ip="10.0.0.2")
    assert a("POST", "/api/me/password", {"current": "wrong wrong", "new": "brand new pass 1"})[0] == 401
    assert a("POST", "/api/me/password", {"current": "correct horse 9", "new": "short"})[0] == 400
    assert a("POST", "/api/me/password", {"current": "correct horse 9", "new": "brand new pass 1"})[0] == 200
    assert a("GET", "/api/me")[0] == 200  # this device stays signed in
    assert b("GET", "/api/me")[0] == 401  # other devices are signed out
    c = Client(app)
    assert c("POST", "/api/auth/login", {"email": "asha@example.com", "password": "correct horse 9"}, ip="10.0.0.4")[0] == 401
    assert c("POST", "/api/auth/login", {"email": "asha@example.com", "password": "brand new pass 1"}, ip="10.0.0.4")[0] == 200


def test_the_mobile_number_is_only_a_record(setup):
    app, _ = setup
    c = Client(app)
    c("POST", "/api/auth/signup", SIGNUP, ip="10.0.0.1")
    c("PATCH", "/api/me", {"mobile": "9000000005"})
    assert c("GET", "/api/me")[1]["mobile"].endswith("005")
    assert c("POST", "/api/auth/code", {"phone": "9000000005"}, ip="10.0.0.2")[0] == 400  # no code sender here
