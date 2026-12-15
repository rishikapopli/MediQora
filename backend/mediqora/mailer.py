"""Sending the one-time sign-in code by email (SMTP).

`from_environment()` returns the function the API calls with (address, code), or None when email sign-in is off.
Only the address and the code go to the mail service. Nothing else about a person is sent.

MEDIQORA_EMAIL  off      (default) email sign-in is not offered
                console  prints the code on this computer (development only; refused in production)
                smtp     sends through your mail service. Needs MEDIQORA_SMTP_HOST, MEDIQORA_SMTP_USER,
                         MEDIQORA_SMTP_PASSWORD, MEDIQORA_SMTP_FROM; optional MEDIQORA_SMTP_PORT (587).
                         Port 587 uses STARTTLS, port 465 uses TLS. The connection is always encrypted.
"""

import logging
import os
import smtplib
import ssl
import sys
from email.message import EmailMessage

from .errors import Problem

log = logging.getLogger("mediqora")


def console(address: str, code: str) -> None:
    name, _, domain = address.partition("@")
    print(f"[development only] code for {name[:1]}•••@{domain}: {code}", file=sys.stderr, flush=True)


def message(sender: str, address: str, code: str) -> EmailMessage:
    mail = EmailMessage()
    mail["Subject"] = f"Your MediQora code is {code}"
    mail["From"], mail["To"] = sender, address
    mail.set_content(
        f"Your MediQora sign-in code is {code}.\n\n"
        "It works for 5 minutes and only once. If you did not ask for it, you can ignore this email: "
        "nobody can sign in without it.\n\nMediQora will never ask you to share this code."
    )
    return mail


def smtp(host: str, port: int, user: str, password: str, sender: str, connect=None):
    def deliver(address: str, code: str) -> None:
        context = ssl.create_default_context()
        stage = "connect"
        try:
            if connect is not None:
                server = connect()
            elif port == 465:
                server = smtplib.SMTP_SSL(host, port, timeout=15, context=context)
            else:
                server = smtplib.SMTP(host, port, timeout=15)
                stage = "starttls"
                server.starttls(context=context)
            with server:
                stage = "login"
                server.login(user, password)
                stage = "send"
                server.send_message(message(sender, address, code))
        except (smtplib.SMTPException, OSError) as error:
            # The kind of error, the step and the server's numeric reply: never the address, the code or the password.
            log.error("email failed at %s: %s %s", stage, type(error).__name__, getattr(error, "smtp_code", ""))
            raise Problem(503, "We could not send the code just now. Please try again.")

    return deliver


def from_environment(production: bool):
    kind = os.environ.get("MEDIQORA_EMAIL", "off")
    if kind == "off":
        return None
    if kind == "console":
        if production:
            raise SystemExit("MEDIQORA_EMAIL=console would print sign-in codes in a server log. Use smtp or off.")
        return console
    if kind == "smtp":
        need = ("MEDIQORA_SMTP_HOST", "MEDIQORA_SMTP_USER", "MEDIQORA_SMTP_PASSWORD", "MEDIQORA_SMTP_FROM")
        missing = [n for n in need if not os.environ.get(n)]
        if missing:
            raise SystemExit("MEDIQORA_EMAIL=smtp needs " + ", ".join(missing) + ".")
        return smtp(os.environ["MEDIQORA_SMTP_HOST"], int(os.environ.get("MEDIQORA_SMTP_PORT", "587")), os.environ["MEDIQORA_SMTP_USER"], os.environ["MEDIQORA_SMTP_PASSWORD"], os.environ["MEDIQORA_SMTP_FROM"])
    raise SystemExit(f"Unknown MEDIQORA_EMAIL value: {kind}")
