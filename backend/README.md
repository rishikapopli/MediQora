# MediQora backend

A small API: sign up and log in with an email address and password, upload a report, have it read
on this machine, and keep it encrypted. It also serves the medical glossary, medicine
information and research from public sources. The frontend uses it through its `/api` proxy.

    .venv/bin/python -m mediqora      # http://127.0.0.1:8787, data in backend/var/

Sign-in is by email and password, so nothing needs sending. (A mobile-number code sender still exists in the code but the screens do not use it; it is off with `MEDIQORA_SMS=off`.) A real server uses `mediqora.wsgi`: see [docs/SECURITY.md](../docs/SECURITY.md) and [docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md).

To analyse a report without the server or an account:

    .venv/bin/python -m mediqora.analyse report.pdf [older_report.pdf] [--explain en|hi|pa]

It flags results against the lab's own range, compares with the older report and
suggests questions. That part uses plain rules and nothing leaves the computer.

## AI: explanations, translation and speech

Copy `.env.example` to `.env`, add `GEMINI_API_KEY` and restart. Without a key these
features say they are off. `ai.py` holds both providers: Gemini first; Claude
(`claude-opus-5-5`) as a fallback if `ANTHROPIC_API_KEY` is set and `anthropic` is
installed. Both get the same JSON schema and the same checks, with timeouts and retries.
Speech is Gemini only.

What leaves the computer, and only with `allow_ai: true`:

- explanations: test names, values, units, ranges, earlier values, age, sex, pregnancy answer;
- translation: the document's text with recognised personal details removed, which the
  person can review and edit first. Recognition can miss things;
- speech: the text being read aloud.

Answers are rejected if they add numbers or doses, or if a translated line changes a
number, unit or medical name. These checks catch slips, not every wrong sentence.

| Route | Does |
|---|---|
| `POST /api/auth/signup` `{email, password, mobile, name, lang, consent}` | create an account; sets a cookie |
| `POST /api/auth/login` `{email, password}` | log in; sets a cookie |
| `POST /api/me/password` `{current, new}` | change the password; other devices are logged out |
| `POST /api/auth/logout` | end the session |
| `GET`, `PATCH`, `DELETE /api/me` | profile; delete needs `{"confirm": "delete my account"}` |
| `GET /api/me/export` | everything stored about you, except the original files |
| `POST /api/reports?type=&pregnant=` | raw PDF, PNG or JPEG body, up to 10 MB |
| `GET /api/reports`, `GET`, `PATCH`, `DELETE /api/reports/{id}` | list, read, set `report_date`, confirm values, delete |
| `GET /api/reports/{id}/file` | the uploaded file, to its owner |
| `GET /api/reports/{id}/analysis` | flags, urgency, related results, trend, questions |
| `POST /api/reports/{id}/interpret` `{lang, allow_ai}` | explanation of every test; saved per language |
| `GET /api/reports/{id}/translation-preview` | the text that would be sent |
| `POST /api/reports/{id}/translate` `{lang, text?, allow_ai}` | translation and plain words, line by line |
| `POST /api/speech` `{text, allow_ai}` | WAV audio |
| `GET /api/trends`, `/api/status` | history, whether AI is on |
| `GET /api/glossary?q&category&type` | word list search |
| `GET /api/glossary/entry?id=`, `GET /api/glossary/topics?q=` | sourced profile; MedlinePlus topics |
| `GET /api/medicines?q&by&page`, `GET /api/medicines/{rxcui}` | search by name, class or condition; label profile |
| `POST /api/interactions` `{medicines, conditions?}` | label-based interaction check |
| `GET /api/research/papers?q&type&page&india`, `/api/research/trials?q&india&token` | PubMed, ClinicalTrials.gov |
| `POST /api/translate` `{text, lang, names?, allow_ai}` | plain words for public source text |
| `POST /api/ask` `{question, lang, allow_ai}` | answer with citations to fetched sources |
| `GET`, `POST`, `DELETE /api/library/{term,medicine,paper,viewed,search}` | saved items and history |
| `GET /api/reports/{id}/context` | glossary links and results to read together |
| `GET /api/reports/{id}/preview?page` | one page of the uploaded file as a picture (`X-Pages` header) |
| `POST /api/explain` `{kind, ref, lang, allow_ai}` | AI explanation of a term, medicine label, paper or trial |
| `POST /api/reports/{id}/ask` `{lang, question?, allow_ai}` | analysis of a report, or an answer about it, with sources |
| `GET`, `PUT /api/questions` `{questions}` | questions for the doctor |

Results marked `needs_check` must be shown as unconfirmed, never as fact. Tests outside
`catalog.py` are listed only when a line reads as name, value and range. The urgent limits
(`interpret.py`), ranges, the glossary's own wording and the AI wording need a clinician's review.

**Protections built in and tested:** codes expire, allow five tries, work once and
are rate limited; cookies are HttpOnly and SameSite=Strict; reports, explanations,
names, numbers and questions are encrypted (AES-256-GCM); every report lookup is
limited to its owner; AI keys stay on the server.

**Not ready for real people.** See the outstanding list in [docs/MEDIQORA_ROADMAP.md](../docs/MEDIQORA_ROADMAP.md).
Gemini has been tried on made-up data only; the Claude fallback never with the real service.
Handwriting is not read, and pictures are read in English only.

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
- `mask.payload` sends only known test names, numbers, units, age and sex. Translation
  sends redacted text instead, which is weaker: that is why it is shown first.
