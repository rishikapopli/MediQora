"""Take an uploaded report, read it on this machine and keep it encrypted."""

import datetime as dt
import io
import json
import re
import secrets
import tempfile
import threading
import time
from dataclasses import asdict
from pathlib import Path

import pypdfium2
from PIL import Image, ImageOps

from . import mask, medical, read
from .errors import Problem
from .parse import cross_check, other_rows, parse
from .store import Store

KINDS = {"application/pdf": ".pdf", "image/png": ".png", "image/jpeg": ".jpg"}
DOC_TYPES = ("auto", "blood", "prescription", "note", "other")
MAX_PIXELS = 40_000_000
_ocr = threading.Lock()  # reading images is heavy: one at a time

MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split()
DATED = re.compile(
    r"(?i)\b(?:collected|collection|reported|report|registered|received|drawn|sample|date)\b[^\n\d]{0,25}"
    r"(\d{1,2})[-/. ](\d{1,2}|[a-z]{3,9})[-/. ,]+(\d{4}|\d{2}(?![\d:]))"
)


def report_date(text: str) -> str | None:
    for line in text.splitlines():
        if re.search(r"(?i)birth|\bdob\b", line):
            continue
        if m := DATED.search(line):
            day, month, year = m[1], m[2].lower(), m[3]
            try:
                number = int(month) if month.isdigit() else MONTHS.index(month[:3]) + 1
                return dt.date(int(year) + (2000 if len(year) == 2 else 0), number, int(day)).isoformat()
            except ValueError:
                continue
    return None


def _check_size(width: float, height: float) -> None:
    # Very large or very thin pictures would use huge amounts of memory when enlarged.
    if width * height > MAX_PIXELS or max(width, height) > 5 * min(width, height):
        raise Problem(422, "That picture or page is an unusual size. Try a normal photo of the whole page.")


def _read_image(path: Path):
    with Image.open(path) as image:
        _check_size(*image.size)
    path = read.upright(path)
    first = read.tesseract_text(path)
    return first, cross_check(parse(first), parse(read.rapidocr_text(path)))


def extract(path: Path):
    """Return (all text, rows). Rows that need a person to check them carry reasons."""
    read.validate(path)
    if path.suffix != ".pdf":
        with _ocr:
            return _read_image(path)
    text = read.pdf_text(path)
    rows = parse(text)
    if rows or len(text.strip()) > 20:
        return text, rows
    # A scanned PDF has no text inside, so read its pages as pictures.
    texts, rows = [], {}
    with _ocr:
        pdf = pypdfium2.PdfDocument(str(path))
        try:
            if len(pdf) > read.MAX_PAGES:
                raise Problem(422, "That report has too many pages.")
            for number, page in enumerate(pdf):
                width, height = page.get_size()
                _check_size(width * 200 / 72, height * 200 / 72)
                image = path.with_name(f"page{number}.png")
                page.render(scale=200 / 72).to_pil().save(image)
                page_text, page_rows = _read_image(image)
                texts.append(page_text)
                for row in page_rows:
                    rows.setdefault(row.test, row)
        finally:
            pdf.close()
    return "\n".join(texts), list(rows.values())


def add(store: Store, user_id: int, content_type: str, content: bytes, doc_type: str = "auto", pregnant: bool | None = None) -> dict:
    if doc_type not in DOC_TYPES:
        raise Problem(400, "Unknown document type.")
    suffix = KINDS.get(content_type)
    if suffix is None:
        raise Problem(415, "Upload a PDF, PNG or JPEG.")
    with tempfile.TemporaryDirectory(dir=store.tmp) as folder:  # plain copy, removed at once
        path = Path(folder) / f"upload{suffix}"
        path.write_bytes(content)
        try:
            text, rows = extract(path)
        except Problem:
            raise
        except ValueError as error:
            raise Problem(422, f"Could not accept that file: {error}.")
        except Exception:
            raise Problem(422, "Could not read that file.")

    known = list(rows)  # tests we recognise, before any unknown ones are added
    if doc_type in ("auto", "blood"):
        # Unknown tests read from a picture have only one reader behind them.
        for row in other_rows(text):
            if suffix != ".pdf":
                row.review.append("read by one reader only")
            rows.append(row)
    else:
        rows = []
    if doc_type == "blood" and not rows:
        raise Problem(422, "No blood test results were found in that file. Try a clear photo or PDF, or choose another document type.")
    if not rows and len(text.strip()) < 10:
        raise Problem(422, "No text could be read from that file. Handwriting is not supported; try a clear printed page.")
    # Only medical documents are kept. This runs before anything is stored or passed to an AI.
    if not medical.is_medical(text, known):
        raise Problem(422, medical.REFUSAL)
    if doc_type == "auto":
        looks_prescribed = re.search(r"(?m)^\s*(Rx\b|(Tab|Cap|Syp|Inj)\.? )", text)
        doc_type = "blood" if rows else "prescription" if looks_prescribed else "other"
    report_id = secrets.token_urlsafe(16)
    who = json.loads(mask.payload(text))  # age and sex only
    data = {
        "id": report_id,
        "doc_type": doc_type,
        "mime": content_type,
        "added": time.time(),
        "report_date": report_date(text),
        "age": who["age"],
        "sex": who["sex"],
        "pregnant": pregnant,
        "text": text.strip(),
        "results": [{**asdict(row), "needs_check": bool(row.review)} for row in rows],
        "ai": {},
    }
    context = f"report:{user_id}:{report_id}"
    (store.files / report_id).write_bytes(store.seal(content, "file:" + context))
    with store.db() as db:
        db.execute("INSERT INTO reports VALUES (?, ?, ?, ?)", (report_id, user_id, data["added"], store.seal_json(data, context)))
    return data


def _open(store: Store, user_id: int, row) -> dict:
    data = store.open_json(row["data"], f"report:{user_id}:{row['id']}")
    # Reports saved by an earlier version have fewer fields.
    for key, default in (("doc_type", "blood"), ("text", ""), ("ai", {}), ("pregnant", None), ("mime", data.get("kind"))):
        data.setdefault(key, default)
    return data


def original(store: Store, user_id: int, report_id: str) -> tuple[str, bytes]:
    """The uploaded file, for its owner only."""
    data = one(store, user_id, report_id)
    blob = (store.files / report_id).read_bytes()
    return data["mime"], store.open(blob, f"file:report:{user_id}:{report_id}")


def page_image(store: Store, user_id: int, report_id: str, page: int) -> tuple[bytes, int]:
    """One page of the uploaded file as a picture for the screen, and how many pages there are."""
    mime, content = original(store, user_id, report_id)
    if mime == "application/pdf":
        pdf = pypdfium2.PdfDocument(content)
        total = len(pdf)
        if not 1 <= page <= total:
            raise Problem(404, "That page is not in the document.")
        image = pdf[page - 1].render(scale=2).to_pil()
    else:
        total = 1
        if page != 1:
            raise Problem(404, "That page is not in the document.")
        image = ImageOps.exif_transpose(Image.open(io.BytesIO(content)))
    image.thumbnail((1400, 2000))
    out = io.BytesIO()
    image.convert("RGB").save(out, "JPEG", quality=85)
    return out.getvalue(), total


def all_for(store: Store, user_id: int) -> list[dict]:
    with store.db() as db:
        rows = db.execute("SELECT id, data FROM reports WHERE user_id = ? ORDER BY created DESC", (user_id,)).fetchall()
    return [_open(store, user_id, row) for row in rows]


def one(store: Store, user_id: int, report_id: str) -> dict:
    # Always filter by owner: an id alone must never be enough.
    with store.db() as db:
        row = db.execute("SELECT id, data FROM reports WHERE id = ? AND user_id = ?", (report_id, user_id)).fetchone()
    if row is None:
        raise Problem(404, "No such report.")
    return _open(store, user_id, row)


def set_date(store: Store, user_id: int, report_id: str, value) -> dict:
    """Many reports print no date we can find, and comparing them needs one."""
    try:
        day = dt.date.fromisoformat(value)
    except (TypeError, ValueError):
        raise Problem(400, "Send the date as YYYY-MM-DD.")
    if not dt.date(1950, 1, 1) <= day <= dt.date.today():
        raise Problem(400, "That date is not possible.")
    data = one(store, user_id, report_id)
    data["report_date"] = day.isoformat()
    data["ai"] = {}
    return _save(store, user_id, data)


def confirm(store: Store, user_id: int, report_id: str, values) -> dict:
    """The person checks an uncertain value against their paper report."""
    data = one(store, user_id, report_id)
    rows = {row["test"]: row for row in data["results"]}
    if not isinstance(values, list) or not 0 < len(values) <= len(rows):
        raise Problem(400, "Send the values you have checked.")
    for item in values:
        row = rows.get(item.get("test")) if isinstance(item, dict) else None
        value = item.get("value") if row else None
        if row is None or type(value) not in (int, float) or not 0 <= value < 1e7:
            raise Problem(400, "Each entry needs a test from this report and a number.")
        row.update(value=float(value), needs_check=False, confirmed=True)
    data["ai"] = {}  # written for the old numbers
    return _save(store, user_id, data)


def keep_ai(store: Store, user_id: int, report_id: str, key: str, result: dict) -> None:
    data = one(store, user_id, report_id)
    data["ai"][key] = result
    _save(store, user_id, data)


def _save(store: Store, user_id: int, data: dict) -> dict:
    sealed = store.seal_json(data, f"report:{user_id}:{data['id']}")
    with store.db() as db:
        db.execute("UPDATE reports SET data = ? WHERE id = ? AND user_id = ?", (sealed, data["id"], user_id))
    return data


def delete(store: Store, user_id: int, report_id: str) -> None:
    with store.db() as db:
        if not db.execute("DELETE FROM reports WHERE id = ? AND user_id = ?", (report_id, user_id)).rowcount:
            raise Problem(404, "No such report.")
    (store.files / report_id).unlink(missing_ok=True)
