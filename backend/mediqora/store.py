"""SQLite for records, AES-256-GCM for anything personal."""

import hashlib
import hmac
import json
import os
import secrets
import sqlite3
import time
from contextlib import closing
from pathlib import Path

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT, phone_hash TEXT UNIQUE NOT NULL,
  profile BLOB, questions BLOB, consent_at REAL NOT NULL);
CREATE TABLE IF NOT EXISTS codes (
  phone_hash TEXT PRIMARY KEY, code_hash TEXT NOT NULL, expires REAL NOT NULL, attempts INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE, expires REAL NOT NULL);
CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  created REAL NOT NULL, data BLOB NOT NULL);
CREATE TABLE IF NOT EXISTS hits (bucket TEXT NOT NULL, at REAL NOT NULL);
CREATE INDEX IF NOT EXISTS hits_bucket ON hits (bucket, at);
-- Added for the knowledge features. Public source answers, so not encrypted.
CREATE TABLE IF NOT EXISTS cache (key TEXT PRIMARY KEY, at REAL NOT NULL, body TEXT NOT NULL);
-- Saved, viewed and searched items. `ref` is a keyed hash, `data` is encrypted.
CREATE TABLE IF NOT EXISTS library (
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE, kind TEXT NOT NULL, ref TEXT NOT NULL,
  at REAL NOT NULL, data BLOB NOT NULL, PRIMARY KEY (user_id, kind, ref));
"""


class Store:
    def __init__(self, root: Path, key: bytes | None = None):
        self.root = Path(root)
        self.files = self.root / "files"
        self.tmp = self.root / "tmp"
        for folder in (self.root, self.files, self.tmp):
            folder.mkdir(mode=0o700, parents=True, exist_ok=True)
        key = key or self._local_key()
        self._seal_key = hmac.digest(key, b"encrypt", "sha256")
        self._hash_key = hmac.digest(key, b"lookup", "sha256")
        with self.db() as db:
            db.executescript(SCHEMA)
        os.chmod(self.root / "mediqora.db", 0o600)

    def _local_key(self) -> bytes:
        """For development. A server must pass a key held outside the data folder."""
        path = self.root / "key"
        try:
            fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        except FileExistsError:
            return path.read_bytes()
        key = secrets.token_bytes(32)
        with os.fdopen(fd, "wb") as f:
            f.write(key)
        return key

    def db(self):
        """A connection that commits on success and always closes."""
        conn = sqlite3.connect(self.root / "mediqora.db", timeout=10)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON")
        conn.execute("PRAGMA secure_delete = ON")
        return _Session(conn)

    def digest(self, *parts: str) -> str:
        return hmac.new(self._hash_key, "\0".join(parts).encode(), hashlib.sha256).hexdigest()

    # `context` ties a ciphertext to its owner, so records cannot be swapped between people.
    def seal(self, data: bytes, context: str) -> bytes:
        nonce = secrets.token_bytes(12)
        return nonce + AESGCM(self._seal_key).encrypt(nonce, data, context.encode())

    def open(self, blob: bytes, context: str) -> bytes:
        return AESGCM(self._seal_key).decrypt(blob[:12], blob[12:], context.encode())

    def seal_json(self, value, context: str) -> bytes:
        return self.seal(json.dumps(value, ensure_ascii=False).encode(), context)

    def open_json(self, blob: bytes | None, context: str, default=None):
        return default if blob is None else json.loads(self.open(blob, context))

    def allow(self, bucket: str, limit: int, window: float) -> bool:
        """Count one attempt against `bucket`; False once `limit` is reached within `window` seconds."""
        now = time.time()
        with self.db() as db:
            db.execute("BEGIN IMMEDIATE")
            db.execute("DELETE FROM hits WHERE at < ?", (now - 86400,))
            count = db.execute("SELECT COUNT(*) FROM hits WHERE bucket = ? AND at > ?", (bucket, now - window)).fetchone()[0]
            if count >= limit:
                return False
            db.execute("INSERT INTO hits VALUES (?, ?)", (bucket, now))
        return True


class _Session:
    def __init__(self, conn: sqlite3.Connection):
        self.conn = conn

    def __enter__(self) -> sqlite3.Connection:
        return self.conn

    def __exit__(self, kind, *_):
        with closing(self.conn):
            self.conn.rollback() if kind else self.conn.commit()
