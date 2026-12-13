"""Make synthetic lab reports with known answers. Every person here is invented.

Each report is saved three ways: digital PDF, flat scan, and rough phone photo.
"""

import json
import random
from pathlib import Path

import numpy as np
import pypdfium2
from PIL import Image, ImageFilter
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

from mediqora.catalog import TESTS

FONT_DIR = Path("/System/Library/Fonts/Supplemental")

# name -> (low, high, decimals); None means an open-ended range
RANGES = {
    "Haemoglobin": (12.0, 15.5, 1), "Total Leucocyte Count": (4000, 11000, 0),
    "Platelet Count": (1.5, 4.5, 2), "RBC Count": (3.8, 4.8, 2),
    "Fasting Glucose": (70, 100, 0), "HbA1c": (4.0, 5.6, 1),
    "Total Cholesterol": (None, 200, 0), "HDL Cholesterol": (40, None, 0),
    "LDL Cholesterol": (None, 100, 0), "Triglycerides": (None, 150, 0),
    "TSH": (0.4, 4.5, 2), "Total T3": (80, 200, 0), "Total T4": (5.1, 14.1, 1),
    "Creatinine": (0.6, 1.2, 2), "Urea": (15, 40, 0), "Uric Acid": (2.6, 6.0, 1),
    "SGOT (AST)": (5, 40, 0), "SGPT (ALT)": (7, 56, 0),
    "Total Bilirubin": (0.3, 1.2, 2), "Vitamin D": (30, 100, 1),
    "Vitamin B12": (200, 900, 0),
}

PEOPLE = ["Ananya Verma", "Rohit Menon", "Farah Qureshi", "Harpreet Gill",
          "Sourav Banerjee", "Lakshmi Iyer", "Imran Shaikh", "Neha Kulkarni"]
DOCTORS = ["Kavita Rao", "Sanjay Bhatt", "Meera Nair"]
STREETS = ["14 Gulmohar Lane, Indiranagar", "Flat 302 Sai Residency, Baner",
           "7 Lake View Road, Salt Lake"]


def make_truth(i: int, rng: random.Random) -> dict:
    name = PEOPLE[i % len(PEOPLE)]
    results = []
    for test in rng.sample(list(RANGES), 12):
        low, high, places = RANGES[test]
        lo = low if low is not None else high * 0.5
        hi = high if high is not None else low * 1.8
        value = round(rng.uniform(lo * 0.8, hi * 1.3), places)
        results.append({
            "test": test,
            "printed_name": rng.choice(TESTS[test][0]),
            "value": int(value) if places == 0 else value,
            "places": places,
            "unit": TESTS[test][1],
            "low": low,
            "high": high,
        })
    # Deliberately invalid numbers: real Aadhaar never starts with 0 or 1,
    # and real Indian mobiles never start with 5.
    pii = {
        "name": name,
        "doctor": rng.choice(DOCTORS),
        "address": rng.choice(STREETS),
        "phone": f"+91 55555 {rng.randint(10000, 99999)}",
        "email": name.lower().replace(" ", ".") + "@example.com",
        "aadhaar": f"1{rng.randint(100, 999)} {rng.randint(1000, 9999)} {rng.randint(1000, 9999)}",
        "abha": f"00-{rng.randint(1000, 9999)}-{rng.randint(1000, 9999)}-{rng.randint(1000, 9999)}",
        "lab_id": f"LAB{rng.randint(100000, 999999)}",
    }
    return {
        "layout": "ABCD"[i % 4],
        "age": rng.randint(24, 68),
        "sex": rng.choice(["Female", "Male"]),
        "pii": pii,
        "results": results,
    }


def _range_text(r: dict) -> str:
    fmt = lambda v: f"{v:.{r['places']}f}"
    if r["low"] is None:
        return f"< {fmt(r['high'])}"
    if r["high"] is None:
        return f"> {fmt(r['low'])}"
    return f"{fmt(r['low'])} - {fmt(r['high'])}"


def draw_pdf(truth: dict, path: Path) -> None:
    layout = truth["layout"]
    regular, bold = {
        "A": ("Arial", "Arial Bold"), "B": ("Times New Roman", "Times New Roman Bold"),
        "C": ("Verdana", "Verdana Bold"), "D": ("Courier New", "Courier New Bold"),
    }[layout]
    for font in (regular, bold):
        pdfmetrics.registerFont(TTFont(font, str(FONT_DIR / f"{font}.ttf")))
    pii = truth["pii"]
    c = canvas.Canvas(str(path), pagesize=A4)
    y = 800

    def text(x, content, size=9.5, font=regular):
        c.setFont(font, size)
        c.drawString(x, y, content)

    text(40, ["Sunrise Diagnostics", "CityCare Path Labs", "Apex Clinical Laboratory",
              "Niramaya Diagnostic Centre"]["ABCD".index(layout)], 15, bold)
    y -= 26
    title = "Mr." if truth["sex"] == "Male" else "Mrs."
    header = [
        (f"Patient Name : {title} {pii['name']}", f"Lab No : {pii['lab_id']}"),
        (f"Age / Sex : {truth['age']} Years / {truth['sex']}", f"Phone : {pii['phone']}"),
        (f"Ref. By : Dr. {pii['doctor']}", f"Email : {pii['email']}"),
        (f"Address : {pii['address']}", ""),
        (f"Aadhaar : {pii['aadhaar']}", f"ABHA : {pii['abha']}"),
    ]
    for left, right in header:
        text(40, left, 8.5)
        text(350, right, 8.5)
        y -= 14
    y -= 12

    columns = {
        "A": [("Test", 40), ("Result", 250), ("Unit", 330), ("Reference Range", 430)],
        "B": [("Investigation", 40), ("Result", 240), ("Bio. Ref. Interval", 320), ("Units", 460)],
        "C": [("Test Name", 40), ("Value", 260), ("Units", 340), ("Range", 450)],
        "D": [("TEST", 40), ("RESULT", 240), ("UNIT", 320), ("REFERENCE", 430)],
    }[layout]
    for label, x in columns:
        text(x, label, 9.5, bold)
    c.line(40, y - 4, 555, y - 4)
    y -= 20

    for r in truth["results"]:
        name = r["printed_name"].upper() if layout == "D" else r["printed_name"].title()
        name = (name.replace("Hba1C", "HbA1c").replace("Tsh", "TSH").replace("Sgot", "SGOT")
                .replace("Sgpt", "SGPT").replace("Hdl", "HDL").replace("Ldl", "LDL")
                .replace("Tlc", "TLC").replace("Rbc", "RBC"))
        value = f"{r['value']:.{r['places']}f}"
        out = (r["low"] is not None and r["value"] < r["low"]) or (
            r["high"] is not None and r["value"] > r["high"])
        if out and layout == "B":
            value += " *"
        cells = [name, value, r["unit"], _range_text(r)]
        if layout == "B":
            cells = [name, value, _range_text(r), r["unit"]]
        for cell, (_, x) in zip(cells, columns):
            text(x, cell, 9.5, bold if out and x == columns[1][1] else regular)
        y -= 17
        if layout == "C":
            text(48, "Method: Automated analyser", 7)
            y -= 13

    y -= 24
    text(40, f"Verified by Dr. {DOCTORS[0]}, MD Pathology  |  Reg. No. KMC45821", 8)
    y -= 12
    text(40, f"This report of {pii['name']} is for clinical correlation only.", 8)
    c.save()


def render(pdf: Path) -> Image.Image:
    return pypdfium2.PdfDocument(str(pdf))[0].render(scale=200 / 72).to_pil().convert("RGB")


def phone_photo(page: Image.Image, seed: int) -> Image.Image:
    rng = np.random.default_rng(seed)
    angle = float(rng.uniform(-2.5, 2.5))
    img = page.rotate(angle, expand=True, fillcolor=(205, 198, 188), resample=Image.BICUBIC)
    img = img.resize((int(img.width * 0.68), int(img.height * 0.68)))
    img = img.filter(ImageFilter.GaussianBlur(0.7))
    pixels = np.asarray(img).astype(float)
    shade = np.linspace(1.0, 0.68, pixels.shape[1])[None, :, None]  # uneven light
    pixels = pixels * shade + rng.normal(0, 7, pixels.shape)
    return Image.fromarray(np.clip(pixels, 0, 255).astype(np.uint8))


def generate(out: Path, count: int = 24, seed: int = 7) -> None:
    out.mkdir(parents=True, exist_ok=True)
    rng = random.Random(seed)
    for i in range(count):
        truth = make_truth(i, rng)
        stem = out / f"report_{i:02d}"
        draw_pdf(truth, stem.with_suffix(".pdf"))
        page = render(stem.with_suffix(".pdf"))
        page.save(f"{stem}_scan.png")
        phone_photo(page, seed + i).save(f"{stem}_photo.jpg", quality=55)
        stem.with_suffix(".json").write_text(json.dumps(truth, indent=1, ensure_ascii=False))
