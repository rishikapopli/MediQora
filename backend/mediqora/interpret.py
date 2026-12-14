"""What a blood report means: fixed rules for the facts, AI for the explanation."""

from .ai import TEXT, TEXTS, Service, obj
from .errors import Problem
from .safety import no_new_numbers

LANGUAGES = {"en": "English", "hi": "Hindi", "pa": "Punjabi (Gurmukhi script)"}

# Values beyond these are worth showing to a doctor promptly. Conservative engineering
# choices in the units of catalog.py: a clinician must review them.
URGENT = {
    "Haemoglobin": (7, 20), "Total Leucocyte Count": (2000, 30000), "Platelet Count": (0.5, 10),
    "Fasting Glucose": (54, 300), "Post-meal Glucose": (54, 400), "Sodium": (125, 155),
    "Potassium": (3.0, 6.0), "Calcium": (7, 12), "Creatinine": (None, 4), "Total Bilirubin": (None, 10),
    "SGPT (ALT)": (None, 500), "SGOT (AST)": (None, 500), "TSH": (None, 50), "CRP": (None, 100),
}

GROUPS = [
    ["Haemoglobin", "RBC Count", "PCV", "MCV", "MCH", "MCHC", "Ferritin", "Serum Iron", "Vitamin B12"],
    ["Fasting Glucose", "Post-meal Glucose", "HbA1c"],
    ["Total Leucocyte Count", "Neutrophils", "Lymphocytes", "Monocytes", "Eosinophils", "ESR", "CRP"],
    ["TSH", "Free T3", "Free T4", "Total T3", "Total T4"],
    ["Total Cholesterol", "HDL Cholesterol", "LDL Cholesterol", "VLDL Cholesterol", "Triglycerides"],
    ["SGPT (ALT)", "SGOT (AST)", "Alkaline Phosphatase", "Total Bilirubin", "Direct Bilirubin", "Albumin", "Total Protein"],
    ["Creatinine", "Urea", "Uric Acid", "Sodium", "Potassium", "Chloride"],
    ["Vitamin D", "Calcium", "Alkaline Phosphatase"],
]


def urgent(test: str, value: float) -> bool:
    low, high = URGENT.get(test, (None, None))
    return (low is not None and value < low) or (high is not None and value > high)


def related(test: str) -> list[str]:
    return list(dict.fromkeys(t for group in GROUPS if test in group for t in group if t != test))


SYSTEM = """You help an adult in India with no medical training understand their own blood test report.
The input is JSON: age, sex, pregnancy, and each result with the laboratory's range, a status already
worked out from that range, any earlier value, and related results from the same report.

Write every field in the language asked for, in short, warm, everyday sentences. Keep test names,
units and medical abbreviations in English, with a simple explanation beside them.

For each test fill in:
- measures: what the test looks at.
- meaning: what this particular result shows, read together with the related results given.
- why_low / why_high: common general reasons a result of this test can be low, and high.
- implications: what an abnormal result can matter for. If the result is in range, say so calmly.
- symptoms: symptoms that can go with an abnormal result, noting many people have none.
- related_tests: other tests a doctor might consider.
- next_steps: what to ask or check with a doctor.

Rules: speak of possibilities, never state that the person has a disease or deficiency. Never invent a
reference range; if a result has none, say it cannot be judged here. Never name a medicine, supplement
or dose, and never tell the person to start or stop anything. Write no numbers except those in the input.
If a result is marked urgent, say clearly to contact a doctor promptly. Use pregnancy, age and sex where
they change the meaning, and say when a lab range may not apply in pregnancy."""

FIELDS = ("measures", "meaning", "why_low", "why_high", "implications")
LISTS = ("symptoms", "related_tests", "next_steps")


def outgoing(analysis: dict, age, sex, pregnant) -> dict:
    """Exactly what is sent: no names, dates or text from the report. Unconfirmed values are held back."""
    values = {r["test"]: r for r in analysis["results"] if r["status"] != "check"}
    results = [
        {
            **{k: r[k] for k in ("test", "value", "unit", "low", "high", "status", "urgent")},
            "previous_value": r["change"]["previous"] if r["change"] else None,
            "related_results": [
                {k: values[t][k] for k in ("test", "value", "unit", "status")} for t in related(r["test"]) if t in values
            ],
        }
        for r in values.values()
    ]
    return {"age": age, "sex": sex, "pregnant": pregnant, "results": results}


def interpret(analysis: dict, age, sex, pregnant, lang: str, service: Service) -> dict:
    if lang not in LANGUAGES:
        raise Problem(400, "Unsupported language.")
    sent = outgoing(analysis, age, sex, pregnant)
    if not sent["results"]:
        raise Problem(422, "There are no confirmed results to explain yet.")
    names = [r["test"] for r in sent["results"]]
    known = {float(v) for r in sent["results"] for k, v in r.items() if k in ("value", "low", "high", "previous_value") and v is not None}
    if age is not None:
        known.add(float(age))

    out = {"summary": "", "cards": {}, "questions": []}
    provider = ""
    for start in range(0, len(sent["results"]), 15):  # small batches so long reports are not cut off
        batch = sent["results"][start : start + 15]
        tests = [r["test"] for r in batch]
        card = obj({"test": {"type": "string", "enum": tests}, **{f: TEXT for f in FIELDS}, **{f: TEXTS for f in LISTS}})
        schema = obj({"summary": TEXT, "cards": {"type": "array", "items": card}, "questions": TEXTS})

        def check(answer, tests=tests):
            if sorted(c["test"] for c in answer["cards"]) != sorted(tests):
                raise ValueError("give exactly one card for each test")
            texts = [answer["summary"], *answer["questions"]]
            for c in answer["cards"]:
                if not all(c[f].strip() for f in FIELDS):
                    raise ValueError(f"no field may be empty for {c['test']}")
                texts += [c[f] for f in FIELDS] + [item for f in LISTS for item in c[f]]
            for text in texts:
                no_new_numbers(text, known, names)

        answer, provider = service.generate(SYSTEM, {**sent, "results": batch, "language": LANGUAGES[lang]}, schema, check)
        out["summary"] = f"{out['summary']} {answer['summary']}".strip()
        out["cards"].update({c.pop("test"): c for c in answer["cards"]})
        out["questions"] += answer["questions"]
    return {
        **out,
        "lang": lang,
        "provider": provider,
        "note": "Written by AI to help you learn. It can be wrong, it is not a diagnosis or medical advice. Check with your doctor.",
    }
