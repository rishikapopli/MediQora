# MediQora backend

No web server or API yet. So far this folder holds the report reading and masking test.

## Extraction and masking test

Before building screens, this checks whether lab reports can be read accurately
and whether personal details can be kept away from an external AI.

All reports are synthetic and every person in them is invented. No network calls
are made while reading or masking, and no API key is needed.

    mediqora/   reading, parsing and masking
    evals/      synthetic report generator, scoring and results
    tests/      unit tests

Setup, from this `backend/` folder (needs Python 3.12 and Tesseract; the generator uses fonts that ship with macOS):

    python3.12 -m venv .venv
    .venv/bin/pip install -r requirements.txt

Run:

    .venv/bin/python -m pytest -q
    .venv/bin/python -m evals.run             # development set
    .venv/bin/python -m evals.run --seed 101  # another set

## Limits of this test

- Synthetic reports are cleaner and more regular than real ones.
- Only page one of each report is turned into scans and photos.
- Masking was checked against the kinds of personal detail the generator prints.
- The allowlist sends only known test names, numbers, units, age and sex. Its
  privacy strength comes from that design; unfamiliar tests are dropped.
