# MediGlossary and MediDrug Intelligence

Written 14 December 2026. Everything below was run on this computer; nothing is deployed.

## India first (added 14 December 2026)

- Reports: reads `gm%`, `g%`, `lakhs/cumm`, `/cu.mm`, `mill/cumm`, `IU/L`, `Upto`, short names
  (Hb, FBS, PPBS, S. Creatinine), two-digit years and `Age/Sex: 34 Yrs / F`. Counts such as
  `180000 /cumm` platelets are shown as 1.8 lakh/cumm. Names after `W/O`, `S/O` are removed.
- Medicines: Indian names (paracetamol, salbutamol) and compositions copied from a strip
  (`Telmisartan IP 40 mg + Amlodipine IP 5 mg`). Brand names are still not recognised.
- Glossary: 151 words, including blood report terms and common medicines, searchable by everyday words (sugar, BP, khoon ki kami, peeliya, pathri).
- Research: "India" is ticked by default for publications and trials; links to ICMR, NHM,
  CDSCO, Jan Aushadhi and CTRI.

## AI explanations and report analysis

- `explain.py`: the server fetches one term page, label, abstract or registry entry and the
  model may use only that. Saved per language and reused for up to 7 days.
- Report analysis (`rag.py`): the report (blood values and ranges only; for other documents
  the text with recognised personal details removed) plus MedlinePlus pages, labels of
  medicines the document names, and PubMed reviews. Every point cites a source; numbers must
  appear in what is cited. Urgent values are flagged by fixed rules, not by the AI.
- Tried live with Gemini on made-up data: term, medicine and paper explanations (Hindi,
  English, Punjabi), a blood report, a question in Hindi and a prescription. No fluent reader
  or clinician has checked the wording.

## 1. Repository audit (before this work)

- Frontend: React 19, Vite, TypeScript, Tailwind, hash routes. Backend: Python 3.12,
  standard-library WSGI, SQLite, AES-256-GCM. No framework to migrate.
- Glossary: 27 hand-written words with one-line meanings. No profiles, no sources.
- Medicines: 10 hard-coded entries in `data/medicines.json`. No search of real data.
- No interaction checker, research, saved items or links from reports to words.
- Sign-in, report storage, analysis, translation and speech worked and were kept.

## 2. Reused

Sign-in and sessions, rate limiting, encryption, the AI provider layer (Gemini first,
Claude fallback), the number and script checks, redaction, translation, speech, report
analysis, the dashboard design and components.

## 3. New files

    backend/mediqora/sources.py        fetch, cache, retry, pacing
    backend/mediqora/pages.py          MedlinePlus HTML to sections
    backend/mediqora/glossary.py       search, profiles, report links
    backend/mediqora/medicines.py      RxNorm identity, openFDA labels
    backend/mediqora/interactions.py   label-based checker
    backend/mediqora/research.py       PubMed, ClinicalTrials.gov
    backend/mediqora/rag.py            retrieve, answer, check citations
    backend/mediqora/library.py        saved items and history
    backend/tests/test_knowledge.py
    frontend/src/components/app/{Interactions,Research,Saved,lib}.tsx

The requested `medical_rag`, `drug_identifier` and similar services map onto these:
identity is in `medicines.py`, translation in `translate.py`, AI in `ai.py`, citation
checking in `rag.py`.

## 4. Modified

Backend: `api.py`, `store.py`, `translate.py`, `safety.py`, `ai.py`,
`data/glossary.json` (85 words in 15 categories). Removed: `knowledge.py`,
`data/medicines.json`. Frontend: `api.ts`, `useRoute.ts`, `Dashboard`, `Glossary`,
`Medicines`, `Mine`, `ResultCard`.

## 5. Database

Two tables, created on start; existing data is untouched.

- `cache(key, at, body)`: public source responses. No account data.
- `library(user_id, kind, ref, at, data)`: saved items and history. `data` is
  encrypted, `ref` is a keyed hash, and rows go when the account is deleted.

## 6. API endpoints

Listed in [backend/README.md](../backend/README.md). All need a sign-in except the
glossary word list. Source lookups are limited to 150 per 10 minutes per person,
AI calls to 40 per hour.

## 7. External services (no keys needed)

| Service | Used for |
|---|---|
| RxNorm and RxClass (US NLM) | identifying medicines, brands, classes |
| openFDA drug labels, linked to DailyMed | label sections and interaction text |
| MedlinePlus (lab test pages, topics, Connect) | term profiles and links |
| PubMed E-utilities | publications |
| ClinicalTrials.gov API v2 | registered studies, with an India filter |
| Gemini (needs a key) | answers, plain words, translation, speech |

Only search words are sent to the public services. A search word can itself be
sensitive (for example a condition), and these services are in the US. RxNav's
interaction API has been discontinued, so interactions come from label text.

**India:** no official medicine API was found. CDSCO publishes approval lists as files
and Jan Aushadhi publishes its product list as a PDF. Neither is loaded, so the app
makes no claim about approval or availability in India and links to both.

## 8. Environment variables

No new ones. See `backend/.env.example`: `GEMINI_API_KEY`, optional
`ANTHROPIC_API_KEY`, `GEMINI_MODEL`, `GEMINI_TTS_MODEL`; `MEDIQORA_DATA` and
`MEDIQORA_PORT` change the data folder and port.

## 9. Local setup

    cd backend && python3.12 -m venv .venv && .venv/bin/pip install -r requirements.txt
    cp .env.example .env            # add the Gemini key
    .venv/bin/python -m mediqora
    npm --prefix ../frontend install && npm --prefix ../frontend run dev

## 10. Deployment

**Not ready to deploy.** `python -m mediqora` serves this computer only and prints
sign-in codes to the terminal. Before real people use it:

1. An SMS provider for codes.
2. A production WSGI server behind HTTPS, building `Api(...)` with the real origin
   and `secure_cookie=True`.
3. `npm run build` and serve `frontend/dist`, proxying `/api` to the backend.
4. The encryption key kept outside the data folder, plus backups.
5. A security and privacy review (India's DPDP Act), clinical review of wording, and
   a check of each source's terms. An openFDA key is advisable (limit without one:
   1,000 requests a day).

## 11. Tests

- `pytest`: 58 pass, using stand-ins for the sources and the AI.
- `npm run build`: passes.
- Browser, against a throwaway backend with the live sources: sign-up; glossary search
  by short form, typo, Hindi, Punjabi and symptom; a profile; saving; medicine search
  and profile; interaction check; publications; trials with the India filter; a Gemini
  answer with citations; a label section explained in Hindi; uploading the made-up
  sample report and following its links; no sideways scroll at 375 px.
- Not tested: listening to the audio, a fluent reader's check of Hindi and Punjabi,
  real Indian reports, load, and a source being down in the browser (tested in code).

## 12. Known limits

- Medicine information is one US label per ingredient. Labels vary between makers
  and countries. Dosing sections are left out on purpose.
- Over-the-counter labels often lack mechanism, side effects or interaction sections,
  so those are absent from the profile. Some medicines have no drug class listed.
- Report photos are read in English only; qualitative results (for example Widal, NS1) are not
  listed as results, though they can be asked about.
- Indian brand names are not recognised. Some collide with other names (Crocin is
  also a chemical), so check the active ingredient on the pack.
- The interaction checker only reads label text. "None identified" is not "safe", and
  there is no severity score. Food and condition notes are word matches and can
  include passages that are not really about the question.
- A first lookup can take 20 seconds or more; after that it is cached.
- Glossary wording was written for this app and has not been reviewed by a clinician
  or translator. Profiles are in English; translation is on request.
- Trends are not yet linked to medicines, and nothing recommends a medicine.
