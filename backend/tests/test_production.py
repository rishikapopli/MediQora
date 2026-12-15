"""Settings, SMS and failure messages needed to run MediQora outside a developer's computer."""

import urllib.error

import pytest

from mediqora import ai, sms, wsgi
from mediqora.errors import Problem


def test_rejected_key_says_so_instead_of_busy():
    def refuse(url, body, headers, timeout):
        raise ai.Failed("HTTP 401", retry=False, denied=True)

    service = ai.Service([ai.Gemini("bad", refuse)], wait=lambda s: None)
    with pytest.raises(Problem) as error:
        service.generate("s", {}, ai.obj({"a": ai.TEXT}), lambda a: None)
    assert error.value.status == 503 and "key" in error.value.message


def test_busy_service_is_still_reported_as_busy():
    def busy(url, body, headers, timeout):
        raise ai.Failed("HTTP 500", retry=False)

    with pytest.raises(Problem) as error:
        ai.Service([ai.Gemini("k", busy)], wait=lambda s: None).generate("s", {}, ai.obj({"a": ai.TEXT}), lambda a: None)
    assert error.value.status == 502


def test_http_401_and_403_count_as_a_rejected_key(monkeypatch):
    for code, denied in ((401, True), (403, True), (429, False), (500, False)):
        def fail(request, timeout, code=code):
            raise urllib.error.HTTPError("u", code, "x", {}, None)

        monkeypatch.setattr(ai.urllib.request, "urlopen", fail)
        with pytest.raises(ai.Failed) as error:
            ai._post("https://example.test", {}, {}, 1)
        assert error.value.denied is denied


def test_sms_goes_to_the_provider_with_only_number_and_code():
    seen = {}
    sms.msg91("AUTH", "TEMPLATE", post=lambda url, body, headers: seen.update(url=url, body=body, headers=headers))("9876543210", "123456")
    assert seen["body"] == {"template_id": "TEMPLATE", "mobile": "919876543210", "otp": "123456"}
    assert seen["headers"] == {"authkey": "AUTH"}


def test_sms_failure_is_a_safe_message_and_leaks_nothing(caplog):
    def down(url, body, headers):
        raise urllib.error.URLError("no route to 9876543210")

    with pytest.raises(Problem) as error:
        sms.msg91("AUTH", "T", post=down)("9876543210", "123456")
    assert error.value.status == 503 and "9876543210" not in error.value.message
    assert "9876543210" not in caplog.text and "123456" not in caplog.text


def test_production_refuses_to_print_codes(monkeypatch):
    monkeypatch.setenv("MEDIQORA_SMS", "console")
    with pytest.raises(SystemExit):
        sms.from_environment(production=True)
    assert sms.from_environment(production=False) is sms.console


@pytest.mark.parametrize("env, fragment", [
    ({}, "MEDIQORA_ORIGINS"),
    ({"MEDIQORA_ORIGINS": "http://example.com"}, "https"),
    ({"MEDIQORA_ORIGINS": "https://example.com"}, "MEDIQORA_KEY"),
    ({"MEDIQORA_ORIGINS": "https://example.com", "MEDIQORA_KEY": "ab" * 32}, "MEDIQORA_SMS"),
])
def test_production_will_not_start_unsafe(monkeypatch, tmp_path, env, fragment):
    for name in ("MEDIQORA_ORIGINS", "MEDIQORA_KEY", "MEDIQORA_SMS", "MEDIQORA_ENV"):
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setenv("MEDIQORA_DATA", str(tmp_path))
    monkeypatch.setattr(wsgi, "load_env", lambda: None)
    for name, value in env.items():
        monkeypatch.setenv(name, value)
    with pytest.raises(SystemExit) as error:
        wsgi.create_app()
    assert fragment in str(error.value)


def test_proxy_address_is_taken_only_from_the_last_hop(monkeypatch, tmp_path):
    for name, value in {"MEDIQORA_ORIGINS": "https://example.com", "MEDIQORA_KEY": "ab" * 32, "MEDIQORA_SMS": "msg91",
                        "MSG91_AUTHKEY": "a", "MSG91_TEMPLATE_ID": "t", "MEDIQORA_TRUST_PROXY": "1", "MEDIQORA_DATA": str(tmp_path)}.items():
        monkeypatch.setenv(name, value)
    monkeypatch.setattr(wsgi, "load_env", lambda: None)
    seen = {}
    monkeypatch.setattr(wsgi, "Api", lambda *a, **k: lambda environ, start: seen.update(ip=environ["REMOTE_ADDR"]) or [])
    wsgi.create_app()({"REMOTE_ADDR": "10.0.0.2", "HTTP_X_FORWARDED_FOR": "6.6.6.6, 203.0.113.9"}, None)
    assert seen["ip"] == "203.0.113.9"


def test_backup_is_readable_and_excludes_the_key(tmp_path):
    from mediqora import backup
    from mediqora.store import Store

    store = Store(tmp_path / "data")
    sealed = store.seal(b"secret report", "ctx")
    (store.files / "abc").write_bytes(sealed)
    with store.db() as db:
        db.execute("INSERT INTO cache VALUES ('k', 1, 'public')")
    target = backup.backup(tmp_path / "data", tmp_path / "out")
    assert not (target / "key").exists()
    assert (target / "files" / "abc").read_bytes() == sealed
    restored = Store(target, key=(tmp_path / "data" / "key").read_bytes())
    with restored.db() as db:
        assert db.execute("SELECT body FROM cache").fetchone()["body"] == "public"
    assert restored.open(sealed, "ctx") == b"secret report"


def test_usage_counts_without_naming_anyone(tmp_path):
    from mediqora import usage
    from mediqora.store import Store

    store = Store(tmp_path)
    for bucket in ("ai:1", "ai:2", "upload:1", "sources:7", "ip:1.2.3.4"):
        store.allow(bucket, 99, 60)
    counts = usage.summary(store)
    assert counts["AI requests"] == 2 and counts["Document uploads"] == 1 and counts["Public source lookups"] == 1
    assert "1.2.3.4" not in str(counts)


def test_health_check_answers_only_when_the_database_works(tmp_path):
    from mediqora import ai
    from mediqora.api import Api
    from mediqora.store import Store
    from test_api import Client

    store = Store(tmp_path)
    client = Client(Api(store, lambda *a: None, ("http://localhost:5173",), service=ai.Service([])))
    assert client("GET", "/api/health") == (200, {"ok": True})
    (tmp_path / "mediqora.db").unlink()
    (tmp_path / "mediqora.db").mkdir()  # the database file is now unusable
    assert client("GET", "/api/health")[0] == 503
