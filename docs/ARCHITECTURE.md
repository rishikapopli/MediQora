# Architecture

## Parts

    Browser  ->  website (React, static files)  ->  /api  ->  API (Python WSGI)  ->  SQLite + encrypted files
                                                                   |-> Gemini / Claude (only after the person allows)
                                                                   |-> RxNorm, DailyMed/openFDA, MedlinePlus, PubMed, ClinicalTrials.gov

The website and `/api` must share one address: the cookie is SameSite=Strict. In development the Vite server proxies
`/api` to the API (`API_URL` changes the target). In production one web server (see `deploy/Caddyfile`) serves
`frontend/dist` and forwards `/api` to the API.

## Backend (`backend/mediqora/`)

| File | Job |
|---|---|
| `api.py` | routes, sign-in checks, limits, security headers |
| `wsgi.py` · `__main__.py` | production entry (`gunicorn "mediqora.wsgi:create_app()"`) and the development entry |
| `auth.py` · `sms.py` | email-and-password accounts and sessions; the older mobile-code sender (console for development, MSG91 untested, off with `MEDIQORA_SMS=off`) |
| `store.py` | SQLite, AES-256-GCM, keyed hashes, rate limit counters |
| `read.py` · `reports.py` · `parse.py` · `catalog.py` | reading PDFs and pictures (pdfplumber, Tesseract plus RapidOCR cross-check), turning a page the right way up, finding test, value, unit, range; what happens to each upload |
| `analyse.py` · `interpret.py` | status against the lab's own range, urgency, trends; AI explanation of confirmed values |
| `mask.py` · `translate.py` · `safety.py` | removing personal details; translation; checks on AI answers |
| `ai.py` | Gemini then Claude, same schema and checks, retry rules, clear message when a key is rejected |
| `glossary.py` · `medicines.py` · `interactions.py` · `research.py` · `sources.py` · `rag.py` · `explain.py` · `library.py` | MediGlossary, MediDrug, interactions, research, cached source fetching, answers that cite sources, saved items |
| `backup.py` · `usage.py` | consistent backup; counts of use in the last 24 hours |

## How a report is read

1. Upload is checked (type by content, size, pages, pixel count).
2. A picture is turned the right way up (phone orientation, then the best of four quarter-turns by how many words Tesseract reads confidently) and levelled for tilt up to 15 degrees.
3. Two readers (Tesseract and RapidOCR) read it. A number counts as clear only if both agree. Anything else is stored with reasons (`review`) and shown as "Unable to determine" with a box to type the number from the paper.
4. Rows are matched to a catalogue of tests and units (including Indian ones such as lakh/cumm and gm%). Unknown tests with a printed range are listed too, flagged as read by one reader.
5. The original, the text and the rows are encrypted and stored.
6. Status is worked out from the range printed on that report. Nothing diagnoses.

Not done: handwriting, languages other than English in pictures, tables without a name-value-range line layout, more than 10 pages.

## Data stored (`backend/var/` or `MEDIQORA_DATA`)

`mediqora.db` (SQLite) and `files/` (one encrypted file per upload). Users, codes and sessions hold only hashes. Reports, profile, questions, explanations and saved items are encrypted blobs. Cached public source answers are not encrypted because they are public.

## Frontend (`frontend/src/`)

Hash routes. `App.tsx` signs in and holds the person. `components/sections` is the landing page, `components/auth` sign-in and sign-up, `components/app` the dashboard. Colours are tokens in `index.css`; `:root[data-theme='dark']` re-defines them and `.on-dark` panels keep the plum look. `theme.ts` follows the system setting until a person chooses, then remembers the choice on that device.

## Deploying (templates, not yet run on a server)

1. Server with Python 3.12, Tesseract, Node build of the site, Caddy (`deploy/Caddyfile`) and systemd (`deploy/mediqora.service`).
2. `/etc/mediqora.env` (mode 600) from `backend/.env.example`: `MEDIQORA_ORIGINS`, `MEDIQORA_KEY`, `MEDIQORA_DATA`, `MEDIQORA_SMS=off` (or a provider and its keys), `MEDIQORA_TRUST_PROXY=1`, `GEMINI_API_KEY`.
3. `pip install -r backend/requirements-prod.txt`; `npm --prefix frontend ci && npm --prefix frontend run build`.
4. Monitor `GET /api/health`; run `python -m mediqora.usage` for AI and lookup counts; log level via `MEDIQORA_LOG`.
5. Backups: `deploy/backup.sh` daily. Restore = stop the service, put `mediqora.db` and `files/` back, start. The key is not in the backup.

SQLite with one server is enough for early use. It does not allow several servers, so scaling out needs a move to PostgreSQL and object storage. Error tracking beyond logs (for example a hosted error service) is not set up; adding one means sending error details to a third party and is a decision for the owner.
