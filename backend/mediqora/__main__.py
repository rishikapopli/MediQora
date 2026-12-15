"""Run the API for development: python -m mediqora"""

import logging
import os
import sys
from pathlib import Path
from socketserver import ThreadingMixIn
from wsgiref.simple_server import WSGIRequestHandler, WSGIServer, make_server

from . import mailer, sms
from .api import Api
from .config import load_env
from .store import Store

PORT = int(os.environ.get("MEDIQORA_PORT", "8787"))
ORIGINS = tuple(f"http://{host}:{port}" for host in ("localhost", "127.0.0.1") for port in (5173, 5174, *(int(p) for p in os.environ.get("MEDIQORA_DEV_PORTS", "").split(",") if p)))


class Server(ThreadingMixIn, WSGIServer):
    daemon_threads = True


class Handler(WSGIRequestHandler):
    timeout = 30

    def log_message(self, *args):  # no request lines: keep personal data out of logs
        pass


def main() -> None:
    logging.basicConfig(level=logging.INFO)
    load_env()
    store = Store(Path(os.environ.get("MEDIQORA_DATA", Path(__file__).parent.parent / "var")))
    # There is no SMS sender yet, so this entry point serves this computer only.
    email = mailer.from_environment(False) or mailer.console  # development: codes print here
    app = Api(store, sms.console, ORIGINS, secure_cookie=False, deliver_email=email, email_live=email is not mailer.console)
    with make_server("127.0.0.1", PORT, app, server_class=Server, handler_class=Handler) as server:
        print(f"MediQora API on http://127.0.0.1:{PORT}", file=sys.stderr, flush=True)
        server.serve_forever()


if __name__ == "__main__":
    main()
