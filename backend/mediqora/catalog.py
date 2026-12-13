"""Tests we support. Only rows that match this list can ever leave the server."""

# canonical name -> (aliases as printed on reports, canonical unit)
TESTS: dict[str, tuple[tuple[str, ...], str]] = {
    "Haemoglobin": (("haemoglobin", "hemoglobin", "haemoglobin (hb)"), "g/dL"),
    "Total Leucocyte Count": (("total leucocyte count", "total leukocyte count", "tlc"), "cells/cumm"),
    "Platelet Count": (("platelet count",), "lakh/cumm"),
    "RBC Count": (("rbc count", "total rbc count"), "million/cumm"),
    "Fasting Glucose": (("fasting blood sugar", "glucose fasting", "fasting plasma glucose"), "mg/dL"),
    "HbA1c": (("hba1c", "glycated haemoglobin", "glycosylated hemoglobin"), "%"),
    "Total Cholesterol": (("total cholesterol", "cholesterol total"), "mg/dL"),
    "HDL Cholesterol": (("hdl cholesterol",), "mg/dL"),
    "LDL Cholesterol": (("ldl cholesterol",), "mg/dL"),
    "Triglycerides": (("triglycerides",), "mg/dL"),
    "TSH": (("tsh", "thyroid stimulating hormone"), "µIU/mL"),
    "Total T3": (("total t3", "t3 total"), "ng/dL"),
    "Total T4": (("total t4", "t4 total"), "µg/dL"),
    "Creatinine": (("serum creatinine", "creatinine"), "mg/dL"),
    "Urea": (("blood urea", "serum urea"), "mg/dL"),
    "Uric Acid": (("uric acid", "serum uric acid"), "mg/dL"),
    "SGOT (AST)": (("sgot (ast)", "sgot", "ast (sgot)"), "U/L"),
    "SGPT (ALT)": (("sgpt (alt)", "sgpt", "alt (sgpt)"), "U/L"),
    "Total Bilirubin": (("total bilirubin", "bilirubin total"), "mg/dL"),
    "Vitamin D": (("vitamin d (25-oh)", "25-oh vitamin d", "vitamin d total"), "ng/mL"),
    "Vitamin B12": (("vitamin b12", "vitamin b-12"), "pg/mL"),
}

UNITS = (
    "g/dL", "cells/cumm", "lakh/cumm", "million/cumm", "mg/dL", "%",
    "µIU/mL", "ng/dL", "µg/dL", "U/L", "ng/mL", "pg/mL",
)

# Widest believable numbers for a result or a range limit, in the unit above.
# These catch reading errors, not illness. Engineering guesses: a clinician must review them.
LIMITS: dict[str, tuple[float, float]] = {
    "Haemoglobin": (2, 25), "Total Leucocyte Count": (100, 500_000),
    "Platelet Count": (0.05, 30), "RBC Count": (0.5, 10),
    "Fasting Glucose": (20, 1000), "HbA1c": (2, 20),
    "Total Cholesterol": (40, 1000), "HDL Cholesterol": (5, 200),
    "LDL Cholesterol": (10, 800), "Triglycerides": (10, 5000),
    "TSH": (0.001, 500), "Total T3": (10, 1000), "Total T4": (0.5, 40),
    "Creatinine": (0.1, 30), "Urea": (3, 500), "Uric Acid": (0.5, 30),
    "SGOT (AST)": (2, 10_000), "SGPT (ALT)": (2, 10_000),
    "Total Bilirubin": (0.05, 60), "Vitamin D": (2, 400), "Vitamin B12": (30, 5000),
}
