"""Modules share one sign-in, and each person's saved items stay their own."""

from test_api import Client, pdf, setup, signed_in  # noqa: F401  (fixtures)

PDF = "application/pdf"


def test_every_module_needs_a_signed_in_person(setup):
    app, _, _ = setup
    anonymous = Client(app)
    for method, path in [("GET", "/api/glossary?q=tsh"), ("GET", "/api/glossary/entry?id=tsh"), ("GET", "/api/medicines?q=a"),
                         ("POST", "/api/interactions"), ("GET", "/api/research/papers?q=a"), ("GET", "/api/research/trials?q=a"),
                         ("POST", "/api/ask"), ("POST", "/api/explain"), ("POST", "/api/translate"), ("POST", "/api/speech"),
                         ("GET", "/api/library/term"), ("POST", "/api/library/term"), ("GET", "/api/trends"), ("GET", "/api/questions")]:
        assert anonymous(method, path, {} if method != "GET" else None)[0] == 401, path


def test_saved_items_persist_and_belong_to_one_person(setup):
    asha, ravi = signed_in(setup, "9000000001", "Asha"), signed_in(setup, "9000000002", "Ravi", ip="10.0.0.2")
    assert asha("POST", "/api/library/term", {"ref": "tsh", "title": "TSH"})[0] == 200
    assert [i["ref"] for i in asha("GET", "/api/library/term")[1]["items"]] == ["tsh"]
    assert ravi("GET", "/api/library/term")[1]["items"] == []
    assert ravi("DELETE", "/api/library/term?ref=tsh")[0] == 200  # removing someone else's does nothing
    assert len(asha("GET", "/api/library/term")[1]["items"]) == 1
    assert asha("DELETE", "/api/library/term?ref=tsh")[0] == 200
    assert asha("GET", "/api/library/term")[1]["items"] == []


def test_questions_and_reports_stay_private_and_leave_with_the_account(setup):
    app, store, _ = setup
    asha, ravi = signed_in(setup, "9000000001", "Asha"), signed_in(setup, "9000000002", "Ravi", ip="10.0.0.2")
    status, report = asha("POST", "/api/reports?type=blood", pdf(), PDF)
    assert status == 200
    asha("PUT", "/api/questions", {"questions": ["Should we check again?"]})
    assert ravi("GET", "/api/questions")[1] == {"questions": []}
    for path in (f"/api/reports/{report['id']}", f"/api/reports/{report['id']}/file", f"/api/reports/{report['id']}/analysis"):
        assert ravi("GET", path)[0] == 404
    assert asha("DELETE", "/api/me", {"confirm": "delete my account"})[0] == 200
    assert not (store.files / report["id"]).exists()
    with store.db() as db:
        assert db.execute("SELECT COUNT(*) FROM reports").fetchone()[0] == 0
        assert db.execute("SELECT COUNT(*) FROM library").fetchone()[0] == 0


def test_the_analysis_says_why_a_value_needs_checking(setup):
    asha = signed_in(setup)
    _, report = asha("POST", "/api/reports?type=blood", pdf(), PDF)
    _, analysis = asha("GET", f"/api/reports/{report['id']}/analysis")
    assert all({"review", "confirmed"} <= set(r) for r in analysis["results"])


def test_questions_follow_the_chosen_language(tmp_path):
    from mediqora import analyse

    rows = [{"test": "TSH", "status": "high", "urgent": False, "change": {"direction": "up"}}, {"test": "Ferritin", "status": "check", "urgent": False, "change": None}]
    english, hindi, punjabi = (analyse.questions(rows, lang) for lang in ("en", "hi", "pa"))
    assert len(english) == len(hindi) == len(punjabi) == 3
    assert "TSH" in hindi[0] and "TSH" in punjabi[0]  # the test name stays as printed on the report
    assert hindi[0] != english[0] and punjabi[0] != hindi[0]
    assert analyse.questions(rows, "xx") == english  # unknown language falls back to English


def test_common_indian_brands_resolve_to_their_ingredients():
    from mediqora import brands

    assert brands.lookup("Dolo 650") == ["paracetamol"] and brands.lookup("Crocin 500 mg tablet") == ["paracetamol"]
    assert brands.lookup("Combiflam") == ["ibuprofen", "paracetamol"]
    assert brands.lookup("Pan-40") == ["pantoprazole"]
    assert brands.lookup("somethingunknown") is None


def test_trends_count_a_same_day_reupload_once_and_report_totals():
    from mediqora import analyse

    row = {"test": "TSH", "value": 6.8, "unit": "uIU/mL", "low": 0.4, "high": 4.5}
    reports = [
        {"report_date": "2026-11-14", "added": 2, "results": [row]},
        {"report_date": "2026-11-14", "added": 1, "results": [row]},  # the same day again
        {"report_date": "2026-12-05", "added": 3, "results": [{**row, "value": 4.0}]},
        {"report_date": None, "added": 4, "results": [row]},
    ]
    tests = analyse.history(reports)
    assert [p["value"] for p in tests["TSH"]] == [6.8, 4.0] and tests["TSH"][0]["high"] == 4.5
    assert analyse.history_summary(reports, tests) == {"reports": 4, "dated": 2, "undated": 1, "tracked": 1, "outside": 0}
