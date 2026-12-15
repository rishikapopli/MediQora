"""Read text from a report on this machine. Nothing here touches the network."""

from functools import lru_cache
from pathlib import Path

import numpy as np
import pdfplumber
import pytesseract
from PIL import Image, ImageFilter, ImageOps

MAX_BYTES = 10 * 1024 * 1024
MAX_PAGES = 10
MAGIC = {".pdf": b"%PDF-", ".png": b"\x89PNG", ".jpg": b"\xff\xd8\xff"}


def validate(path: Path) -> None:
    """Reject uploads that are too big or are not what their name claims."""
    magic = MAGIC.get(path.suffix.lower())
    if magic is None:
        raise ValueError("unsupported file type")
    if path.stat().st_size > MAX_BYTES:
        raise ValueError("file too large")
    with path.open("rb") as f:
        if not f.read(len(magic)) == magic:
            raise ValueError("file content does not match its extension")


def pdf_text(path: Path) -> str:
    validate(path)
    with pdfplumber.open(path) as pdf:
        if len(pdf.pages) > MAX_PAGES:
            raise ValueError("too many pages")
        return "\n".join(p.extract_text(layout=True) or "" for p in pdf.pages)


def tesseract_text(path: Path) -> str:
    validate(path)
    image = _clean(Image.open(path))
    return pytesseract.image_to_string(image, config="--psm 6 -c preserve_interword_spaces=1")


def _clean(image: Image.Image) -> Image.Image:
    """Remove uneven light, enlarge small photos and straighten tilted lines."""
    gray = ImageOps.grayscale(image)
    if gray.width < 2000:
        scale = 2000 / gray.width
        gray = gray.resize((2000, int(gray.height * scale)), Image.LANCZOS)
    paper = gray.filter(ImageFilter.GaussianBlur(25))
    flat = np.clip(np.asarray(gray, float) / np.maximum(np.asarray(paper, float), 1) * 255, 0, 255)
    flat = ImageOps.autocontrast(Image.fromarray(flat.astype(np.uint8)), cutoff=1)

    # Text rows are sharpest when the page is level, so try rotations: wide steps first, then finer ones.
    small = ImageOps.invert(flat).resize((flat.width // 4, flat.height // 4))

    def sharpness(a: float) -> float:
        return np.asarray(small.rotate(a), float).sum(axis=1).var()

    coarse = max((a / 2 for a in range(-30, 31)), key=sharpness)
    angle = max((coarse + a / 8 for a in range(-8, 9)), key=sharpness)
    return flat.rotate(angle, expand=True, fillcolor=255, resample=Image.BICUBIC)


def _confident_words(image: Image.Image) -> int:
    """How many words Tesseract reads with good confidence: a page that is the wrong way up scores near zero."""
    small = image.copy()
    small.thumbnail((1400, 1400))
    data = pytesseract.image_to_data(small, config="--psm 6", output_type=pytesseract.Output.DICT)
    return sum(1 for word, conf in zip(data["text"], data["conf"]) if len(word.strip()) >= 3 and float(conf) >= 60)


def upright(path: Path) -> Path:
    """A copy of the picture the right way up: phone orientation applied, then sideways or upside-down pages turned.

    The right turn is the one where the most words are read confidently, so this works for any document type.
    The uploaded original is not changed.
    """
    validate(path)
    with Image.open(path) as opened:
        image = ImageOps.exif_transpose(opened).convert("RGB")
    best, best_score = image, _confident_words(image)
    if best_score < 20:  # reads badly the way it is: try the other three ways up
        for turn in (90, 180, 270):
            turned = image.rotate(turn, expand=True)
            score = _confident_words(turned)
            if score > best_score * 1.5 and score >= 10:
                best, best_score = turned, score
    target = path.with_name(f"{path.stem}-upright.png")
    best.save(target)
    return target


@lru_cache(maxsize=1)
def _rapid():
    from rapidocr_onnxruntime import RapidOCR

    return RapidOCR()


def rapidocr_text(path: Path) -> str:
    validate(path)
    boxes, _ = _rapid()(str(path))
    return _to_lines(boxes or [])


def _to_lines(boxes: list) -> str:
    """Join word boxes into rows, left to right, following any page tilt."""
    items = []
    slopes = []
    for quad, text, _score in boxes:
        (x0, y0), (x1, y1) = quad[0], quad[1]
        if x1 - x0 > 100:
            slopes.append((y1 - y0) / (x1 - x0))
        height = abs(quad[3][1] - quad[0][1])
        cx = sum(p[0] for p in quad) / 4
        cy = sum(p[1] for p in quad) / 4
        items.append((cx, cy, height, text))
    slope = sorted(slopes)[len(slopes) // 2] if slopes else 0.0
    rows: list[list] = []
    for cx, cy, height, text in sorted(items, key=lambda i: i[1] - slope * i[0]):
        level = cy - slope * cx
        if rows and abs(level - rows[-1][0]) < height * 0.6:
            rows[-1][1].append((cx, text))
        else:
            rows.append([level, [(cx, text)]])
    return "\n".join("   ".join(t for _, t in sorted(r[1])) for r in rows)
