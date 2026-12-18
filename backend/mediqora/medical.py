"""Decide whether an uploaded document is a medical one, before anything is kept or sent to an AI.

Plain rules on the text already read on this machine. A document passes when it holds results for tests we know,
a prescription, or several words that belong on medical paperwork. Nothing leaves the machine to decide this.
"""

import re

# Words that appear on laboratory reports, prescriptions, discharge summaries and scan reports.
TERMS = re.compile(
    r"(?i)\b(?:"
    r"patient|specimen|sample\s+(?:type|collected|collection)|collected|pathology|laborator(?:y|ies)|diagnostic|radiolog\w*|"
    r"reference\s+(?:range|interval|value)s?|bio\.?\s*ref|normal\s+range|haematolog\w*|hematolog\w*|biochemistry|serolog\w*|"
    r"clinical|diagnosis|impression|findings|discharge\s+summary|prescription|dosage|tablets?|capsules?|syrup|injection|"
    r"hospital|clinic|physician|consultant|surgeon|referred\s+by|ref\.?\s+by|uhid|mrn|"
    r"ultrasound|sonograph\w*|x-?ray|mri|ct\s+scan|ecg|ekg|echo(?:cardiogra\w*)?|biopsy|histopatholog\w*|"
    r"blood\s+(?:test|count|pressure|group)|urine|serum|plasma|haemoglobin|hemoglobin|glucose|cholesterol|creatinine|"
    r"mg/dl|g/dl|mmol/l|iu/l|u/l|ng/ml|pg/ml|bpm|mmhg"
    r")\b"
)
PRESCRIBED = re.compile(r"(?m)^\s*(Rx\b|(Tab|Cap|Syp|Inj)\.? )")
NEEDED = 3  # different medical words; a single word such as "hospital" on a bill is not enough

WHAT = "lab reports, prescriptions, scan reports, discharge summaries and doctors' notes"
REFUSAL = (
    f"That does not look like a medical document, so it was not kept or analysed. MediQora reads {WHAT}. "
    "If it is one, try a clearer, straighter photo or a PDF with the text in it."
)


def is_medical(text: str, rows: list) -> bool:
    if rows:  # results for tests we know are the strongest sign there is
        return True
    if PRESCRIBED.search(text):
        return True
    return len({m.lower() for m in TERMS.findall(text)}) >= NEEDED
