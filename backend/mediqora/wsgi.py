"""The server entry for a real deployment: any WSGI server, for example `gunicorn "mediqora.wsgi:create_app()"`.

Everything comes from the environment. Nothing starts without a storage key held outside the data folder.
Run behind a proxy that provides HTTPS, and set MEDIQORA_TRUST_PROXY=1 only if that proxy sets X-Forwarded-For.
"""

import logging
import os
from pathlib import Path

from . import mailer, sms
from .api import Api
from .config import load_env
from .store import Store


def _client_address(app, trust_proxy: bool):
    def wrapped(environ, start_response):
        if trust_proxy:
            # Only the last entry was added by our own proxy; earlier ones can be forged by the client.
            hops = [h.strip() for h in environ.get("HTTP_X_FORWARDED_FOR", "").split(",") if h.strip()]
            if hops:
                environ["REMOTE_ADDR"] = hops[-1]
        return app(environ, start_response)

    return wrapped


def create_app():
    logging.basicConfig(level=os.environ.get("MEDIQORA_LOG", "INFO"))
    load_env()
    production = os.environ.get("MEDIQORA_ENV", "production") != "development"
    origins = tuple(o.strip().rstrip("/") for o in os.environ.get("MEDIQORA_ORIGINS", "").split(",") if o.strip())
    if production and not origins:
        raise SystemExit("Set MEDIQORA_ORIGINS to the website address, for example https://app.example.com")
    if production and any(not o.startswith("https://") for o in origins):
        raise SystemExit("MEDIQORA_ORIGINS must be https:// addresses in production.")
    key_hex = os.environ.get("MEDIQORA_KEY", "")
    if production and len(key_hex) != 64:
        raise SystemExit("Set MEDIQORA_KEY to 64 hex characters (python -c 'import secrets; print(secrets.token_hex(32))'). Keep a copy outside the server: without it nothing stored can be read.")
    store = Store(Path(os.environ.get("MEDIQORA_DATA", Path(__file__).parent.parent / "var")), bytes.fromhex(key_hex) if key_hex else None)
    deliver, deliver_email = sms.from_environment(production), mailer.from_environment(production)
    if deliver is None and deliver_email is None:
        raise SystemExit("Nobody could sign in. Set MEDIQORA_SMS=msg91 or MEDIQORA_EMAIL=smtp.")
    app = Api(store, deliver, origins, secure_cookie=production, sms_live=deliver is not sms.console,
              deliver_email=deliver_email, email_live=deliver_email is not mailer.console)
    return _client_address(app, os.environ.get("MEDIQORA_TRUST_PROXY") == "1")

