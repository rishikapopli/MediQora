"""Sign in with an email address and a password. (A mobile number with a one-time code also works, for accounts made that way.)

The two are separate accounts: nothing links a number to an address. Passwords are never stored: only a salted scrypt hash,
inside the account's encrypted profile."""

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
    """The mobile number sent for a one-time code."""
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


# --- email and password
PASSWORD_MIN, PASSWORD_MAX = 8, 128
_DUMMY: list[str] = []


def _hash_password(password: str, salt: bytes | None = None) -> str:
    salt = salt or secrets.token_bytes(16)
    digest = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1, dklen=32)
    return f"scrypt${salt.hex()}${digest.hex()}"


def _password_matches(password: str, stored: str) -> bool:
    try:
        _, salt, digest = stored.split("$")
        again = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt), n=2**14, r=8, p=1, dklen=32)
        return hmac.compare_digest(again.hex(), digest)
    except ValueError:
        return False


def clean_password(value) -> str:
    if not isinstance(value, str) or not PASSWORD_MIN <= len(value) <= PASSWORD_MAX:
        raise Problem(400, f"Choose a password of {PASSWORD_MIN} to {PASSWORD_MAX} characters.")
    return value


def _start_session(store: Store, db, user_id: int) -> str:
    token = secrets.token_urlsafe(32)
    db.execute("DELETE FROM sessions WHERE expires < ?", (time.time(),))
    db.execute("INSERT INTO sessions VALUES (?, ?, ?)", (_token_hash(token), user_id, time.time() + SESSION_LIFE))
    return token


def start_session_for(store: Store, user_id: int) -> str:
    with store.db() as db:
        return _start_session(store, db, user_id)


def signup(store: Store, body: dict, ip: str) -> tuple[str, int]:
    """Create an account from an email address, a password and a mobile number (kept as a record, never used to sign in)."""
    if not store.allow(f"signup:{ip}", 10, 3600):
        raise Problem(429, "Too many sign-ups from here. Please wait and try again.")
    email, password = _email(body.get("email")), clean_password(body.get("password"))
    mobile, name, lang = _mobile(body.get("mobile")), clean_name(body.get("name")), body.get("lang", "en")
    if lang not in LANGS:
        raise Problem(400, "Unsupported language.")
    if body.get("consent") is not True:
        raise Problem(400, "Please agree to the two statements to create an account.")
    key = store.digest("email", email)
    pw = _hash_password(password)  # slow on purpose; done before taking the database lock
    with store.db() as db:
        db.execute("BEGIN IMMEDIATE")
        if db.execute("SELECT 1 FROM users WHERE phone_hash = ?", (key,)).fetchone():
            raise Problem(409, "There is already an account with this email. Please log in instead.")
        user_id = db.execute("INSERT INTO users (phone_hash, consent_at) VALUES (?, ?)", (key, time.time())).lastrowid
        profile = {"name": name, "lang": lang, "email": email, "mobile": mobile, "pw": pw}
        db.execute("UPDATE users SET profile = ? WHERE id = ?", (store.seal_json(profile, f"profile:{user_id}"), user_id))
        return _start_session(store, db, user_id), user_id


def login(store: Store, body: dict, ip: str) -> tuple[str, int]:
    email = _email(body.get("email"))
    password = body.get("password")
    key = store.digest("email", email)
    if not (store.allow(f"login:{key}", 8, 900) and store.allow(f"loginip:{ip}", 60, 3600)):
        raise Problem(429, "Too many attempts. Please wait a few minutes and try again.")
    wrong = Problem(401, "The email or password is wrong.")
    if not isinstance(password, str) or len(password) > PASSWORD_MAX:
        raise wrong
    with store.db() as db:
        user = db.execute("SELECT id FROM users WHERE phone_hash = ?", (key,)).fetchone()
    if user is None:
        if not _DUMMY:
            _DUMMY.append(_hash_password("not a real password"))
        _password_matches(password, _DUMMY[0])  # the same work as for a real account, so timing does not give it away
        raise wrong
    with store.db() as db:
        row = db.execute("SELECT profile FROM users WHERE id = ?", (user["id"],)).fetchone()
        stored = store.open_json(row["profile"], f"profile:{user['id']}").get("pw", "")
        if not _password_matches(password, stored):
            raise wrong
        return _start_session(store, db, user["id"]), user["id"]


def change_password(store: Store, user_id: int, current, new) -> None:
    new = clean_password(new)
    with store.db() as db:
        row = db.execute("SELECT profile FROM users WHERE id = ?", (user_id,)).fetchone()
        profile = store.open_json(row["profile"], f"profile:{user_id}")
        if not isinstance(current, str) or not _password_matches(current, profile.get("pw", "")):
            raise Problem(401, "The current password is wrong.")
        profile["pw"] = _hash_password(new)
        db.execute("UPDATE users SET profile = ? WHERE id = ?", (store.seal_json(profile, f"profile:{user_id}"), user_id))
        # other devices are signed out; the person stays signed in here
        db.execute("DELETE FROM sessions WHERE user_id = ?", (user_id,))
