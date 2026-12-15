"""Sending the one-time sign-in code by SMS.

`from_environment()` returns the function the API calls with (phone, code).
Only the code and number are given to the provider. Nothing else about a person is sent.

MEDIQORA_SMS  off      mobile sign-in is not offered (use with email sign-in)
              console  prints the code on this computer (development only; refused in production)
              msg91    MSG91 OTP template. NOT yet verified against the live service: see docs/SECURITY.md.
"""

import json
import logging
import os
import sys
import urllib.error
import urllib.request

from .errors import Problem

log = logging.getLogger("mediqora")


def console(phone: str, code: str) -> None:
    print(f"[development only] code for number ending {phone[-3:]}: {code}", file=sys.stderr, flush=True)


def _post(url: str, body: dict, headers: dict) -> None:
    request = urllib.request.Request(url, json.dumps(body).encode(), {"Content-Type": "application/json", **headers})
    with urllib.request.urlopen(request, timeout=10) as response:
        response.read()


def msg91(authkey: str, template: str, post=_post):
    """MSG91's OTP endpoint. India needs a sender ID and message template registered under DLT first."""

    def deliver(phone: str, code: str) -> None:
        try:
            post("https://control.msg91.com/api/v5/otp", {"template_id": template, "mobile": f"91{phone}", "otp": code}, {"authkey": authkey})
        except (urllib.error.URLError, TimeoutError, ValueError) as error:
            log.error("sms failed: %s", type(error).__name__)  # never the number or the code
            raise Problem(503, "We could not send the code just now. Please try again.")

    return deliver


def from_environment(production: bool):
    kind = os.environ.get("MEDIQORA_SMS", "console")
    if kind == "off":
        return None  # mobile sign-in is not offered; there must then be another way in
    if kind == "console":
        if production:
            raise SystemExit("MEDIQORA_SMS=console would print sign-in codes in a server log. Choose a real SMS provider.")
        return console
    if kind == "msg91":
        key, template = os.environ.get("MSG91_AUTHKEY"), os.environ.get("MSG91_TEMPLATE_ID")
        if not key or not template:
            raise SystemExit("MEDIQORA_SMS=msg91 needs MSG91_AUTHKEY and MSG91_TEMPLATE_ID.")
        return msg91(key, template)
    raise SystemExit(f"Unknown MEDIQORA_SMS value: {kind}")
