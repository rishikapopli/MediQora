"""Photos from a phone are often sideways or upside down. All people and values are invented."""

import io

import pypdfium2
import pytest
from PIL import Image
from reportlab.pdfgen import canvas

from mediqora import reports

LINES = [
    "SAMPLE DIAGNOSTICS LAB", "Report Date : 14/11/2026", "Test            Result    Unit      Reference Range",
    "Haemoglobin     10.8      g/dL      12.0 - 15.5", "TSH             6.80      uIU/mL    0.40 - 4.50",
    "Ferritin        11        ng/mL     15 - 150", "Vitamin D       18        ng/mL     30 - 100",
    "Fasting Blood Sugar 92    mg/dL     70 - 100",
]


@pytest.fixture(scope="module")
def page() -> Image.Image:
    out = io.BytesIO()
    sheet = canvas.Canvas(out)
    sheet.setFont("Courier", 14)
    for i, line in enumerate(LINES):
        sheet.drawString(40, 780 - 40 * i, line)
    sheet.save()
    return pypdfium2.PdfDocument(out.getvalue())[0].render(scale=200 / 72).to_pil().convert("RGB")


def values(path):
    _, rows = reports.extract(path)
    return {r.test: r.value for r in rows}


@pytest.mark.parametrize("turn", [0, 90, 180, 270])
def test_a_page_turned_any_way_is_read(tmp_path, page, turn):
    path = tmp_path / "scan.png"
    page.rotate(turn, expand=True, fillcolor="white").save(path)
    assert values(path) == {"Haemoglobin": 10.8, "TSH": 6.8, "Ferritin": 11.0, "Vitamin D": 18.0, "Fasting Glucose": 92.0}


def test_phone_orientation_tag_is_applied(tmp_path, page):
    path = tmp_path / "phone.jpg"
    exif = Image.Exif()
    exif[0x0112] = 6  # the camera was held sideways: viewers must turn the picture
    page.rotate(90, expand=True, fillcolor="white").save(path, exif=exif)  # stored turned the other way
    assert values(path)["TSH"] == 6.8


def test_a_tilted_page_never_gives_a_wrong_number_without_a_flag(tmp_path, page):
    path = tmp_path / "tilt.png"
    page.rotate(-12, expand=True, fillcolor="white").save(path)
    _, rows = reports.extract(path)
    truth = {"Haemoglobin": 10.8, "TSH": 6.8, "Ferritin": 11.0, "Vitamin D": 18.0, "Fasting Glucose": 92.0}
    assert all(r.value == truth[r.test] or r.review for r in rows if r.test in truth)
