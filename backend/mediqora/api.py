"""The HTTP API, as a plain WSGI app."""

import json
import logging
import re
from http import HTTPStatus
from http.cookies import CookieError, SimpleCookie
from urllib.parse import parse_qs

from . import ai, analyse, auth, glossary, interactions, interpret, library, read, reports, translate
from .glossary import Glossary
from .medicines import Medicines
from .medreport import MedReport
from .rag import Rag
from .research import Research
from .sources import Sources
from .errors import Problem
from .explain import Explain
from .store import Store

log = logging.getLogger("mediqora")
COOKIE = "mq_session"


class Api:
    def __init__(self, store: Store, deliver, origins: tuple[str, ...], secure_cookie: bool = True, service: ai.Service | None = None, sources: Sources | None = None, sms_live: bool = False):
        self.ai = service or ai.Service()
        sources = sources or Sources(store)
        self.words, self.drugs, self.research = Glossary(sources), Medicines(sources), Research(sources)
        self.store, self.deliver, self.origins, self.secure, self.sms_live = store, deliver, origins, secure_cookie, sms_live
        self.routes = [
            (method, re.compile(pattern), handler)
            for method, pattern, handler in (
                ("GET", r"/api/health", self.health),
                ("POST", r"/api/auth/code", self.code),
                ("POST", r"/api/auth/verify", self.verify),
                ("POST", r"/api/auth/signup", self.signup),
                ("POST", r"/api/auth/login", self.login),
                ("POST", r"/api/me/password", self.password),
                ("POST", r"/api/auth/logout", self.logout),
                ("GET", r"/api/me", self.me),
                ("PATCH", r"/api/me", self.update_me),
                ("DELETE", r"/api/me", self.delete_me),
                ("GET", r"/api/me/export", self.export),
                ("GET", r"/api/questions", self.questions),
                ("PUT", r"/api/questions", self.save_questions),
                ("GET", r"/api/reports", self.list_reports),
                ("POST", r"/api/reports", self.add_report),
                ("GET", r"/api/trends", self.trends),
                ("GET", r"/api/reports/([\w-]+)/analysis", self.analysis),
                ("GET", r"/api/status", self.status),
                ("GET", r"/api/glossary", self.glossary),
                ("GET", r"/api/glossary/entry", self.glossary_entry),
                ("GET", r"/api/glossary/topics", self.glossary_topics),
                ("GET", r"/api/medicines", self.medicines),
                ("GET", r"/api/medicines/(\d+)", self.medicine),
                ("POST", r"/api/medicines/resolve", self.resolve_brand),
                ("POST", r"/api/medicines/(\d+)/report", self.medicine_report),
                ("POST", r"/api/medicines/(\d+)/ask", self.medicine_ask),
                ("POST", r"/api/interactions", self.interactions),
                ("GET", r"/api/research/papers", self.papers),
                ("GET", r"/api/research/trials", self.trials),
                ("POST", r"/api/translate", self.translate_public),
                ("POST", r"/api/ask", self.ask),
                ("POST", r"/api/explain", self.explain),
                ("POST", r"/api/reports/([\w-]+)/ask", self.ask_report),
                ("GET", r"/api/library/(\w+)", self.library_list),
                ("POST", r"/api/library/(\w+)", self.library_add),
                ("DELETE", r"/api/library/(\w+)", self.library_remove),
                ("GET", r"/api/reports/([\w-]+)/context", self.context),
                ("GET", r"/api/reports/([\w-]+)/file", self.file),
                ("GET", r"/api/reports/([\w-]+)/preview", self.preview),
                ("POST", r"/api/reports/([\w-]+)/interpret", self.interpret),
                ("GET", r"/api/reports/([\w-]+)/translation-preview", self.translation_preview),
                ("POST", r"/api/reports/([\w-]+)/translate", self.translate),
                ("POST", r"/api/speech", self.speech),
                ("GET", r"/api/reports/([\w-]+)", self.get_report),
                ("PATCH", r"/api/reports/([\w-]+)", self.change_report),
                ("DELETE", r"/api/reports/([\w-]+)", self.delete_report),
            )
        ]

    def __call__(self, environ, start_response):
        headers = [
            ("Content-Type", "application/json; charset=utf-8"),
            ("Cache-Control", "no-store"),
            ("X-Content-Type-Options", "nosniff"),
            ("Referrer-Policy", "no-referrer"),
            ("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'"),
        ]
        try:
            status, body = 200, self.handle(environ, headers)
        except Problem as problem:
            status, body = problem.status, {"error": problem.message}
        except Exception as error:
            # Log the kind of failure only: messages can contain report text.
            log.error("request failed: %s", type(error).__name__)
            status, body = 500, {"error": "Something went wrong."}
        if isinstance(body, tuple):  # a file or audio
            kind, data = body
            headers[0] = ("Content-Type", kind)
        else:
            data = json.dumps(body, ensure_ascii=False).encode()
        headers.append(("Content-Length", str(len(data))))
        start_response(f"{status} {HTTPStatus(status).phrase}", headers)
        return [data]

    def handle(self, environ, headers):
        method, path = environ["REQUEST_METHOD"], environ.get("PATH_INFO", "")
        # Browsers send Origin on cross-site requests; refuse other sites' pages.
        origin = environ.get("HTTP_ORIGIN")
        if method != "GET" and origin is not None and origin not in self.origins:
            raise Problem(403, "Request from an unknown site.")
        for wanted, pattern, handler in self.routes:
            if method == wanted and (match := pattern.fullmatch(path)):
                return handler(environ, headers, *match.groups())
        raise Problem(404, "Not found.")

    # --- helpers
    def body(self, environ, limit: int) -> bytes:
        try:
            length = int(environ.get("CONTENT_LENGTH") or 0)
        except ValueError:
            raise Problem(400, "Bad request.")
        if length < 0:
            raise Problem(400, "Bad request.")
        if length > limit:
            raise Problem(413, "That is too large.")
        return environ["wsgi.input"].read(length)

    def json_body(self, environ, limit: int = 16_384) -> dict:
        # Requiring JSON also stops plain HTML forms on other sites from reaching these routes.
        if environ.get("CONTENT_TYPE", "").split(";")[0] != "application/json":
            raise Problem(415, "Send JSON.")
        try:
            value = json.loads(self.body(environ, limit))
        except (ValueError, RecursionError):
            raise Problem(400, "That is not valid JSON.")
        if not isinstance(value, dict):
            raise Problem(400, "Send a JSON object.")
        return value

    def token(self, environ) -> str | None:
        try:
            jar = SimpleCookie(environ.get("HTTP_COOKIE", ""))
        except CookieError:
            return None
        return jar[COOKIE].value if COOKIE in jar else None

    def user(self, environ) -> int:
        return auth.user_for(self.store, self.token(environ))

    def cookie(self, value: str, age: int) -> tuple[str, str]:
        secure = "; Secure" if self.secure else ""
        return "Set-Cookie", f"{COOKIE}={value}; HttpOnly; SameSite=Strict; Path=/api; Max-Age={age}{secure}"

    def profile(self, user_id: int) -> dict:
        with self.store.db() as db:
            row = db.execute("SELECT profile FROM users WHERE id = ?", (user_id,)).fetchone()
        return self.store.open_json(row["profile"], f"profile:{user_id}")

    def public_profile(self, user_id: int) -> dict:
        profile = self.profile(user_id)
        kind = "email" if "email" in profile else "phone"
        # `phone` keeps its old meaning for the screens that read it; `contact` is whichever the account was made with.
        return {"name": profile["name"], "lang": profile["lang"], "via": kind, "contact": auth.mask(kind, profile[kind]),
                "phone": auth.mask("phone", profile["phone"]) if kind == "phone" else "",
                "mobile": auth.mask("phone", profile["mobile"]) if "mobile" in profile else ""}

    # --- routes
    def health(self, environ, headers):
        """For a load balancer or uptime monitor: answers only if the database is readable."""
        try:
            with self.store.db() as db:
                db.execute("SELECT 1").fetchone()
        except Exception:
            raise Problem(503, "The database is not available.")
        return {"ok": True}

    def code(self, environ, headers):
        body = self.json_body(environ)
        if self.deliver is None:
            raise Problem(400, "Signing in with a code is not set up here.")
        auth.send_code(self.store, body, environ.get("REMOTE_ADDR", ""), self.deliver)
        return {"sent": True}

    def verify(self, environ, headers):
        token, user_id = auth.verify(self.store, self.json_body(environ), environ.get("REMOTE_ADDR", ""))
        headers.append(self.cookie(token, auth.SESSION_LIFE))
        return self.public_profile(user_id)

    def signup(self, environ, headers):
        token, user_id = auth.signup(self.store, self.json_body(environ), environ.get("REMOTE_ADDR", ""))
        headers.append(self.cookie(token, auth.SESSION_LIFE))
        return self.public_profile(user_id)

    def login(self, environ, headers):
        token, user_id = auth.login(self.store, self.json_body(environ), environ.get("REMOTE_ADDR", ""))
        headers.append(self.cookie(token, auth.SESSION_LIFE))
        return self.public_profile(user_id)

    def password(self, environ, headers):
        user_id = self.user(environ)
        body = self.json_body(environ)
        if not self.store.allow(f"pw:{user_id}", 10, 900):
            raise Problem(429, "Too many attempts. Please wait a few minutes and try again.")
        auth.change_password(self.store, user_id, body.get("current"), body.get("new"))
        headers.append(self.cookie(auth.start_session_for(self.store, user_id), auth.SESSION_LIFE))
        return {"changed": True}

    def logout(self, environ, headers):
        self.user(environ)
        auth.logout(self.store, self.token(environ))
        headers.append(self.cookie("", 0))
        return {"ok": True}

    def me(self, environ, headers):
        return self.public_profile(self.user(environ))

    def update_me(self, environ, headers):
        user_id = self.user(environ)
        body, profile = self.json_body(environ), self.profile(user_id)
        if "name" in body:
            profile["name"] = auth.clean_name(body["name"])
        if "mobile" in body and "email" in profile:  # a record only: it signs nobody in
            profile["mobile"] = auth._mobile(body["mobile"])
        if "lang" in body:
            if body["lang"] not in auth.LANGS:
                raise Problem(400, "Unsupported language.")
            profile["lang"] = body["lang"]
        with self.store.db() as db:
            db.execute("UPDATE users SET profile = ? WHERE id = ?", (self.store.seal_json(profile, f"profile:{user_id}"), user_id))
        return self.public_profile(user_id)

    def delete_me(self, environ, headers):
        user_id = self.user(environ)
        if self.json_body(environ).get("confirm") != "delete my account":
            raise Problem(400, 'Send {"confirm": "delete my account"}.')
        ids = [r["id"] for r in reports.all_for(self.store, user_id)]
        with self.store.db() as db:
            row = db.execute("SELECT phone_hash FROM users WHERE id = ?", (user_id,)).fetchone()
            db.execute("DELETE FROM codes WHERE phone_hash = ?", (row["phone_hash"],))
            db.execute("DELETE FROM users WHERE id = ?", (user_id,))  # sessions and reports go with it
        for report_id in ids:
            (self.store.files / report_id).unlink(missing_ok=True)
        headers.append(self.cookie("", 0))
        return {"deleted": True}

    def stored_questions(self, user_id: int) -> list[str]:
        with self.store.db() as db:
            row = db.execute("SELECT questions FROM users WHERE id = ?", (user_id,)).fetchone()
        return self.store.open_json(row["questions"], f"questions:{user_id}", [])

    def questions(self, environ, headers):
        return {"questions": self.stored_questions(self.user(environ))}

    def save_questions(self, environ, headers):
        user_id = self.user(environ)
        items = self.json_body(environ).get("questions")
        if not isinstance(items, list) or len(items) > 30 or not all(isinstance(q, str) and 0 < len(q.strip()) <= 200 for q in items):
            raise Problem(400, "Send up to 30 questions of up to 200 characters.")
        items = [q.strip() for q in items]
        with self.store.db() as db:
            db.execute("UPDATE users SET questions = ? WHERE id = ?", (self.store.seal_json(items, f"questions:{user_id}"), user_id))
        return {"questions": items}

    def export(self, environ, headers):
        user_id = self.user(environ)
        profile = {k: v for k, v in self.profile(user_id).items() if k != "pw"}  # never the password hash
        return {"profile": profile, "questions": self.stored_questions(user_id), "reports": reports.all_for(self.store, user_id),
                "library": {kind: library.items(self.store, user_id, kind) for kind in library.KINDS}}

    def list_reports(self, environ, headers):
        return {"reports": reports.all_for(self.store, self.user(environ))}

    def add_report(self, environ, headers):
        user_id = self.user(environ)  # before reading the upload
        if not self.store.allow(f"upload:{user_id}", 20, 3600):
            raise Problem(429, "Too many uploads. Please try again later.")
        content = self.body(environ, read.MAX_BYTES)
        query = parse_qs(environ.get("QUERY_STRING", ""))
        pregnant = {"yes": True, "no": False}.get(query.get("pregnant", [""])[0])
        return reports.add(
            self.store, user_id, environ.get("CONTENT_TYPE", ""), content, query.get("type", ["auto"])[0], pregnant
        )

    def get_report(self, environ, headers, report_id):
        return reports.one(self.store, self.user(environ), report_id)

    def change_report(self, environ, headers, report_id):
        """Set the date, or confirm values checked against the paper."""
        user_id = self.user(environ)
        body = self.json_body(environ)
        if not body.keys() & {"report_date", "results"}:
            raise Problem(400, "Send report_date or results.")
        if "report_date" in body:
            data = reports.set_date(self.store, user_id, report_id, body["report_date"])
        if "results" in body:
            data = reports.confirm(self.store, user_id, report_id, body["results"])
        return data

    def analysed(self, user_id: int, report_id: str) -> tuple[dict, dict]:
        report = reports.one(self.store, user_id, report_id)
        # Only dated reports can be put in order, so only they are compared.
        date = report["report_date"]
        earlier = sorted(
            (r for r in reports.all_for(self.store, user_id) if date and r["report_date"] and r["report_date"] < date),
            key=lambda r: r["report_date"], reverse=True,
        )
        return report, analyse.analyse(report, earlier)

    def analysis(self, environ, headers, report_id):
        report, found = self.analysed(self.user(environ), report_id)
        lang = self.params(environ).get("lang", "en")
        if lang in ("hi", "pa"):  # the questions only; the figures are the same in every language
            found = {**found, "questions": analyse.questions(found["results"], lang), "note": analyse.NOTES[lang]}
        return found

    def status(self, environ, headers):
        # `sms` tells the sign-in screen whether a text message is really sent or the code is printed for a developer.
        return {**self.ai.status(), "sms": "off" if self.deliver is None else "live" if self.sms_live else "console"}

    def params(self, environ) -> dict:
        return {k: v[0] for k, v in parse_qs(environ.get("QUERY_STRING", "")).items()}

    def seeker(self, environ) -> int:
        """Signed in, and not asking the public sources too fast."""
        user_id = self.user(environ)
        if not self.store.allow(f"sources:{user_id}", 150, 600):
            raise Problem(429, "Too many searches. Please wait a few minutes.")
        return user_id

    def page(self, params: dict) -> int:
        return int(params["page"]) if params.get("page", "").isdigit() else 1

    def glossary(self, environ, headers):
        self.user(environ)  # the word list is local, but like everything else it is for signed-in people
        q = self.params(environ)
        return glossary.search(q.get("q", ""), q.get("category", ""), q.get("type", ""))

    def glossary_entry(self, environ, headers):
        self.seeker(environ)
        return self.words.detail(self.params(environ).get("id", ""))

    def glossary_topics(self, environ, headers):
        self.seeker(environ)
        found = self.words.topics(self.params(environ).get("q", ""))
        return {"topics": [{"id": "topic:" + t["title"], "title": t["title"], "url": t["url"]} for t in found], "source": "MedlinePlus, US National Library of Medicine"}

    def medicines(self, environ, headers):
        self.seeker(environ)
        q = self.params(environ)
        return self.drugs.search(q.get("q", ""), q.get("by", "name"), self.page(q))

    def medicine(self, environ, headers, rxcui):
        self.seeker(environ)
        return self.drugs.profile(rxcui)

    def interactions(self, environ, headers):
        self.seeker(environ)
        body = self.json_body(environ)
        return interactions.check(self.drugs, body.get("medicines"), body.get("conditions") or [])

    def papers(self, environ, headers):
        self.seeker(environ)
        q = self.params(environ)
        return self.research.papers(q.get("q", ""), q.get("type", ""), self.page(q), q.get("india") == "1")

    def trials(self, environ, headers):
        self.seeker(environ)
        q = self.params(environ)
        return self.research.trials(q.get("q", ""), q.get("india") == "1", q.get("token", ""))

    def translate_public(self, environ, headers):
        """Explain and translate text that came from a public source, such as a label section."""
        user_id = self.seeker(environ)
        body = self.json_body(environ, 40_000)
        text, lang = body.get("text"), body.get("lang") or self.profile(user_id)["lang"]
        if not isinstance(text, str) or not text.strip():
            raise Problem(400, "There is no text to explain.")
        self.allowed(environ, user_id, body)
        lines, size = [], 0
        for sentence in re.split(r"(?<=[.!?])\s+|\n+|\s*[•■]\s*", text):
            sentence = " ".join(sentence.split())
            if sentence:
                if len(lines) == 40 or size + len(sentence) > 3500:
                    break
                lines.append(sentence)
                size += len(sentence)
        if not lines:
            raise Problem(413, "That text is too long to explain at once.")
        names = [n for n in body.get("names") or [] if isinstance(n, str) and 2 < len(n) <= 60][:12]
        result = translate.translate("\n".join(lines), "", lang, self.ai, private=False, names=names)
        return {**result, "cut": size < len(" ".join(text.split())) - len(lines) * 3}

    def ask(self, environ, headers):
        user_id = self.seeker(environ)
        body = self.json_body(environ)
        self.allowed(environ, user_id, body)
        rag = Rag(self.ai, self.words, self.drugs, self.research)
        return rag.ask(body.get("question"), body.get("lang") or self.profile(user_id)["lang"], self.profile(user_id)["name"])

    def explain(self, environ, headers):
        user_id = self.seeker(environ)
        body = self.json_body(environ)
        self.allowed(environ, user_id, body)
        explainer = Explain(self.ai, self.words, self.drugs, self.research)
        return explainer.explain(body.get("kind"), body.get("ref"), body.get("lang") or self.profile(user_id)["lang"])

    def medicine_report(self, environ, headers, rxcui):
        user_id = self.seeker(environ)
        body = self.json_body(environ)
        self.allowed(environ, user_id, body)
        return MedReport(self.ai, self.drugs).report(rxcui, body.get("lang") or self.profile(user_id)["lang"])

    def medicine_ask(self, environ, headers, rxcui):
        user_id = self.seeker(environ)
        body = self.json_body(environ)
        self.allowed(environ, user_id, body)
        profile = self.profile(user_id)
        return MedReport(self.ai, self.drugs).ask(rxcui, body.get("question"), body.get("lang") or profile["lang"], profile["name"])

    def resolve_brand(self, environ, headers):
        user_id = self.seeker(environ)
        body = self.json_body(environ)
        self.allowed(environ, user_id, body)
        return MedReport(self.ai, self.drugs).resolve(body.get("name"))

    def ask_report(self, environ, headers, report_id):
        """An analysis of one report, or an answer about it, from the report and public sources."""
        user_id = self.seeker(environ)
        body = self.json_body(environ)
        lang = body.get("lang") or self.profile(user_id)["lang"]
        question = body.get("question") or ""
        report, analysis = self.analysed(user_id, report_id)
        key = f"rag:{lang}"
        if not question and key in report["ai"]:
            return report["ai"][key]
        self.allowed(environ, user_id, body)
        rag = Rag(self.ai, self.words, self.drugs, self.research)
        result = rag.report(report, analysis, question, lang, self.profile(user_id)["name"])
        if not question:
            reports.keep_ai(self.store, user_id, report_id, key, result)
        return result

    def library_list(self, environ, headers, kind):
        return {"items": library.items(self.store, self.user(environ), kind)}

    def library_add(self, environ, headers, kind):
        user_id = self.user(environ)
        body = self.json_body(environ)
        return library.add(self.store, user_id, kind, body.get("ref"), body.get("title"), body.get("note", ""))

    def library_remove(self, environ, headers, kind):
        library.remove(self.store, self.user(environ), kind, self.params(environ).get("ref"))
        return {"ok": True}

    def context(self, environ, headers, report_id):
        _, analysis = self.analysed(self.user(environ), report_id)
        return glossary.for_report(analysis["results"])

    def file(self, environ, headers, report_id):
        return reports.original(self.store, self.user(environ), report_id)

    def preview(self, environ, headers, report_id):
        number = self.params(environ).get("page", "1")
        if not number.isdigit():
            raise Problem(400, "That page number is not valid.")
        picture, total = reports.page_image(self.store, self.user(environ), report_id, int(number))
        headers.append(("X-Pages", str(total)))
        return "image/jpeg", picture

    def allowed(self, environ, user_id: int, body: dict) -> None:
        """Nothing is sent to an AI service without a yes, and not too often."""
        if body.get("allow_ai") is not True:
            raise Problem(403, "Allow sending this to the AI service first.")
        if not self.store.allow(f"ai:{user_id}", 40, 3600):
            raise Problem(429, "Too many AI requests. Please try again later.")

    def interpret(self, environ, headers, report_id):
        user_id = self.user(environ)
        body = self.json_body(environ)
        lang = body.get("lang") or self.profile(user_id)["lang"]
        report, analysis = self.analysed(user_id, report_id)
        key = f"interpret:{lang}"
        if key in report["ai"]:
            return report["ai"][key]
        self.allowed(environ, user_id, body)
        result = interpret.interpret(analysis, report.get("age"), report.get("sex"), report["pregnant"], lang, self.ai)
        reports.keep_ai(self.store, user_id, report_id, key, result)
        return result

    def translation_preview(self, environ, headers, report_id):
        user_id = self.user(environ)
        report = reports.one(self.store, user_id, report_id)
        return {"text": translate.preview(report["text"], self.profile(user_id)["name"])}

    def translate(self, environ, headers, report_id):
        user_id = self.user(environ)
        body = self.json_body(environ, 40_000)
        lang = body.get("lang") or self.profile(user_id)["lang"]
        report = reports.one(self.store, user_id, report_id)
        key = f"translate:{lang}"
        text = body.get("text")
        if text is None and key in report["ai"]:
            return report["ai"][key]
        self.allowed(environ, user_id, body)
        if text is not None and not isinstance(text, str):
            raise Problem(400, "Bad text.")
        result = translate.translate(report["text"] if text is None else text, self.profile(user_id)["name"], lang, self.ai)
        reports.keep_ai(self.store, user_id, report_id, key, result)
        return result

    def speech(self, environ, headers):
        """Speech is made separately from translation, from text already on screen."""
        user_id = self.user(environ)
        body = self.json_body(environ, 40_000)
        text = body.get("text")
        if not isinstance(text, str) or not 0 < len(text.strip()) <= 3000:
            raise Problem(400, "Send up to 3000 characters to read aloud.")
        self.allowed(environ, user_id, body)
        return "audio/wav", self.ai.speak(translate.preview(text, self.profile(user_id)["name"]))

    def trends(self, environ, headers):
        every = reports.all_for(self.store, self.user(environ))
        tests = analyse.history(every)
        return {"tests": tests, "summary": analyse.history_summary(every, tests)}

    def delete_report(self, environ, headers, report_id):
        reports.delete(self.store, self.user(environ), report_id)
        return {"deleted": True}
