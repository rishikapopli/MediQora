"""Sign in with a mobile number or an email address, and a one-time code. No passwords.

The two are separate accounts: nothing links a number to an address."""

import hashlib
import hmac
import re
import secrets
import time

from .errors import Problem
from .store import Store

CODE_LIFE = 5 * 60
CODE_TRIES = 5
SESSION_LIFE = 7 * 86400
MOBILE = re.compile(r"[6-9]\d{9}")
LANGS = ("en", "hi", "pa")


def _mobile(value) -> str:
    if not isinstance(value, str) or not MOBILE.fullmatch(value):
        raise Problem(400, "Enter a 10-digit Indian mobile number.")
    return value


EMAIL = re.compile(r"[a-z0-9._%+\-]{1,64}@[a-z0-9\-]+(\.[a-z0-9\-]+)*\.[a-z]{2,}")


def _email(value) -> str:
    address = value.strip().lower() if isinstance(value, str) else ""
    if len(address) > 254 or not EMAIL.fullmatch(address):
        raise Problem(400, "Enter a valid email address.")
    return address


def who(body: dict) -> tuple[str, str]:
    """('email', address) or ('phone', number) from what the sign-in screen sent."""
    if body.get("email") is not None:
        return "email", _email(body["email"])
    return "phone", _mobile(body.get("phone"))


def mask(kind: str, value: str) -> str:
    if kind == "email":
        name, _, domain = value.partition("@")
        return f"{name[:1]}•••@{domain}"
    return "+91 ••••• ••" + value[-3:]


def clean_name(value) -> str:
    name = " ".join(value.split()) if isinstance(value, str) else ""
    if not 1 <= len(name) <= 40:
        raise Problem(400, "Enter a first name of up to 40 characters.")
    return name


def send_code(store: Store, body, ip: str, deliver) -> None:
    """`body` is what the screen sent; a bare mobile number string still works. `deliver(value, code)` sends it."""
    kind, value = who(body if isinstance(body, dict) else {"phone": body})
    key = store.digest(kind, value)
    # Same answer whether or not an account exists, so numbers and addresses cannot be probed.
    allowed = (
        store.allow(f"ip:{ip}", 20, 3600)
        and store.allow(f"gap:{key}", 1, 30)
        and store.allow(f"hour:{key}", 5, 3600)
    )
    if not allowed:
        raise Problem(429, "Too many codes. Please wait and try again.")
    code = f"{secrets.randbelow(10**6):06d}"
    with store.db() as db:
        db.execute(
            "INSERT OR REPLACE INTO codes VALUES (?, ?, ?, 0)",
            (key, store.digest("code", value, code), time.time() + CODE_LIFE),
        )
    deliver(value, code)


def verify(store: Store, body: dict, ip: str) -> tuple[str, int]:
    """Check the code; create the account on first use. Returns (session token, user id)."""
    kind, phone = who(body)  # `phone` is the number or the address
    code = body.get("code")
    key = store.digest(kind, phone)
    if not store.allow(f"verify:{ip}", 30, 3600):
        raise Problem(429, "Too many attempts. Please wait and try again.")
    wrong = Problem(401, "That code is wrong or has expired.")

    with store.db() as db:
        # Count the try before comparing, so parallel guesses cannot slip past the limit.
        tried = db.execute(
            "UPDATE codes SET attempts = attempts + 1 WHERE phone_hash = ? AND attempts < ? AND expires > ?",
            (key, CODE_TRIES, time.time()),
        ).rowcount
        row = db.execute("SELECT code_hash FROM codes WHERE phone_hash = ?", (key,)).fetchone()
    if not tried or not isinstance(code, str) or not hmac.compare_digest(row["code_hash"], store.digest("code", phone, code)):
        raise wrong

    with store.db() as db:
        db.execute("BEGIN IMMEDIATE")
        user = db.execute("SELECT id FROM users WHERE phone_hash = ?", (key,)).fetchone()
        if user is None:
            if body.get("consent") is not True:
                # The code stays usable so the sign-up screen can send it again with consent.
                raise Problem(409, "No account yet. A name and consent are needed to create one.")
            name, lang = clean_name(body.get("name")), body.get("lang", "en")
            if lang not in LANGS:
                raise Problem(400, "Unsupported language.")
            user_id = db.execute(
                "INSERT INTO users (phone_hash, consent_at) VALUES (?, ?)", (key, time.time())
            ).lastrowid
            profile = {"name": name, "lang": lang, kind: phone}
            if kind == "email":
                # A mobile number is asked for too. It is kept for the person's records and is NOT verified:
                # no code is sent to it, and it cannot be used to sign in.
                profile["mobile"] = _mobile(body.get("mobile"))
            db.execute("UPDATE users SET profile = ? WHERE id = ?", (store.seal_json(profile, f"profile:{user_id}"), user_id))
        else:
            user_id = user["id"]
        if not db.execute("DELETE FROM codes WHERE phone_hash = ?", (key,)).rowcount:
            raise wrong  # already used by a parallel request
        token = secrets.token_urlsafe(32)
        db.execute("DELETE FROM sessions WHERE expires < ?", (time.time(),))
        db.execute("INSERT INTO sessions VALUES (?, ?, ?)", (_token_hash(token), user_id, time.time() + SESSION_LIFE))
    return token, user_id


def _token_hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def user_for(store: Store, token: str | None) -> int:
    if token:
        with store.db() as db:
            row = db.execute(
                "SELECT user_id FROM sessions WHERE token_hash = ? AND expires > ?", (_token_hash(token), time.time())
            ).fetchone()
        if row:
            return row["user_id"]
    raise Problem(401, "Please log in.")


def logout(store: Store, token: str) -> None:
    with store.db() as db:
        db.execute("DELETE FROM sessions WHERE token_hash = ?", (_token_hash(token),))
