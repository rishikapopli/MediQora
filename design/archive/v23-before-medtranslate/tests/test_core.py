import json

import pytest

from mediqora import mask, read
from mediqora.parse import cross_check, parse_row

# Invented person; the ID and phone numbers are deliberately invalid.
REPORT = """Patient Name : Mrs. Ananya Verma      Lab No : LAB123456
Age / Sex : 41 Years / Female      Phone : +91 55555 01234
Aadhaar : 1234 5678 9012      ABHA : 00-1234-5678-9012
Email : ananya.verma@example.com
TSH   6.80   µIU/mL   0.40 - 4.50
This report of Ananya Verma is for clinical correlation only."""

SECRETS = ["Ananya", "Verma", "55555", "5678", "LAB123456", "@example"]


@pytest.mark.parametrize("outbound", [mask.redact(REPORT, "Ananya Verma"), mask.payload(REPORT)])
def test_personal_details_removed(outbound):
    for secret in SECRETS:
        assert secret not in outbound


def test_payload_holds_only_results_age_and_sex():
    data = json.loads(mask.payload(REPORT))
    assert set(data) == {"age", "sex", "results"}
    assert data["results"] == [
        {"test": "TSH", "value": 6.8, "unit": "µIU/mL", "low": 0.4, "high": 4.5}
    ]


def test_row_with_range_before_unit_and_flag():
    row = parse_row("Haemoglobin   10.2 *   12.0 - 15.5   g/dL")
    assert (row.value, row.unit, row.low, row.high, row.review) == (10.2, "g/dL", 12.0, 15.5, [])


def test_lost_decimal_point_is_flagged():
    assert "far above the range" in parse_row("Creatinine 110 mg/dL 0.60 - 1.20").review


def test_disguised_file_is_rejected(tmp_path):
    fake = tmp_path / "report.pdf"
    fake.write_bytes(b"MZ not a pdf")
    with pytest.raises(ValueError):
        read.validate(fake)


def test_lost_decimals_in_value_and_range_are_flagged():
    assert "number is not believable for this test" in parse_row("HbA1c 46 % 40 - 56").review


def test_second_reader_disagreement_is_flagged():
    main = [parse_row("TSH 6.80 µIU/mL 0.40 - 4.50")]
    rows = cross_check(main, [parse_row("TSH 8.80 µIU/mL 0.40 - 4.50")])
    assert rows[0].review


def test_missing_unit_in_second_reader_depends_on_rule():
    line, partial = "TSH 6.80 µIU/mL 0.40 - 4.50", "TSH 6.80 0.40 - 4.50"
    assert not cross_check([parse_row(line)], [parse_row(partial)])[0].review
    assert cross_check([parse_row(line)], [parse_row(partial)], strict=True)[0].review
