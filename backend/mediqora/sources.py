"""Fetches from public medical sources, with a cache, timeouts, retries and a gentle pace.

Only search words, medicine names and topic names are sent. Never anything from an account.
"""

import json
import logging
import threading
import time
import urllib.error
import urllib.parse
import urllib.request

from .errors import Problem
from .store import Store

log = logging.getLogger("mediqora")
AGENT = "MediQora/0.1 (health information app)"
DAY = 86400
# Shortest gap between calls to one host, to stay inside each service's published limits.
PACE = {"eutils.ncbi.nlm.nih.gov": 0.4, "wsearch.nlm.nih.gov": 0.8, "api.fda.gov": 0.3, "clinicaltrials.gov": 0.3}


def _get(url: str, timeout: float) -> str:
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": AGENT}), timeout=timeout) as response:
        return response.read().decode("utf-8", "replace")


class Sources:
    def __init__(self, store: Store, get=_get, wait=time.sleep):
        self.store, self.get, self.wait = store, get, wait
        self._last: dict[str, float] = {}
        self._lock = threading.Lock()

    def _pace(self, host: str) -> None:
        with self._lock:
            gap = self._last.get(host, 0) + PACE.get(host, 0.1) - time.monotonic()
            if gap > 0:
                self.wait(gap)
            self._last[host] = time.monotonic()

    def text(self, name: str, url: str, params: dict | None = None, ttl: float = DAY, missing: str | None = "") -> str:
        """`missing` is returned for "not found", which several of these services use for "no results"."""
        if params:
            url += ("&" if "?" in url else "?") + urllib.parse.urlencode(params)
        with self.store.db() as db:
            row = db.execute("SELECT at, body FROM cache WHERE key = ?", (url,)).fetchone()
        if row and time.time() - row["at"] < ttl:
            return row["body"]
        failure = "no answer"
        for attempt in range(3):
            self._pace(urllib.parse.urlsplit(url).hostname)
            try:
                body = self.get(url, 25)
            except urllib.error.HTTPError as error:
                if error.code == 404 and missing is not None:
                    return missing
                failure = f"HTTP {error.code}"
                if error.code != 429 and error.code < 500:
                    break
            except (urllib.error.URLError, TimeoutError, ConnectionError) as error:
                failure = type(error).__name__
            else:
                with self.store.db() as db:
                    db.execute("DELETE FROM cache WHERE at < ?", (time.time() - 7 * DAY,))
                    db.execute("INSERT OR REPLACE INTO cache VALUES (?, ?, ?)", (url, time.time(), body))
                return body
            self.wait(2**attempt)
        log.error("source %s failed: %s", name, failure)
        if row:  # an older copy is better than nothing
            return row["body"]
        raise Problem(502, f"{name} did not answer. Please try again in a little while.")

    def json(self, name: str, url: str, params: dict | None = None, ttl: float = DAY) -> dict:
        body = self.text(name, url, params, ttl, missing="{}")
        try:
            return json.loads(body)
        except ValueError:
            raise Problem(502, f"{name} sent an answer that could not be read.")
