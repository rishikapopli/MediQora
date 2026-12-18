# API

All routes are under `/api`, return JSON unless stated, and use a `mq_session` cookie
(HttpOnly, SameSite=Strict). Everything except `health`, `status` and the two `auth` routes needs a signed-in person.
Errors are `{"error": "..."}` with a status code. Posts must be `application/json` (uploads are the file itself)
and from an allowed website origin. Routes that send anything to an AI service need `"allow_ai": true` in the body.

| Route | Does |
|---|---|
| `GET /api/health` | `{"ok": true}` if the database can be read, else 503. For uptime monitors |
| `GET /api/status` | `{text: [providers], voice: bool, sms: "live", "console" or "off"}` |
| `POST /api/auth/signup` `{email, password, mobile, name, lang, consent}` | create an account (password 8 to 128 characters, `consent` must be `true`); 409 if the email has one; 10 an hour per address; sets the cookie |
| `POST /api/auth/login` `{email, password}` | log in; the same 401 for a wrong password and an unknown email; 8 wrong tries per account per 15 minutes and 60 per address per hour; sets the cookie |
| `POST /api/me/password` `{current, new}` | change the password; every other session ends |
| `POST /api/auth/code` `{phone}` · `POST /api/auth/verify` `{phone, code, ...}` | the older mobile-code sign-in; answers 400 when no SMS sender is set (`MEDIQORA_SMS=off`) |
| `POST /api/auth/logout` | end the session |
| `GET`, `PATCH`, `DELETE /api/me` | profile (`PATCH` takes `name`, `lang`, and `mobile` for email accounts); delete needs `{"confirm": "delete my account"}` and removes reports, files and saved items |
| `GET /api/me/export` | everything stored about you, except the original files |
| `GET`, `PUT /api/questions` `{questions}` | questions for the doctor (up to 30) |
| `POST /api/reports?type=&pregnant=` | raw PDF, PNG or JPEG body, up to 10 MB and 10 pages; 20 an hour |
| `GET /api/reports` · `GET`, `PATCH`, `DELETE /api/reports/{id}` | list, read, set `report_date` or confirm `results` checked against the paper, delete |
| `GET /api/reports/{id}/file` · `/preview?page=` | the original file; one page as a picture (`X-Pages` header) |
| `GET /api/reports/{id}/analysis` | status of each result against the lab's own range, `review` reasons, `confirmed`, urgency, related results, change since the last report, questions |
| `GET /api/reports/{id}/context` | glossary links and patterns to read together |
| `POST /api/reports/{id}/interpret` `{lang, allow_ai}` | explanation of each test (confirmed values only); kept per language |
| `GET /api/reports/{id}/translation-preview` | the exact text that translation would send |
| `POST /api/reports/{id}/translate` `{lang, text?, allow_ai}` | line-by-line translation and plain words |
| `POST /api/reports/{id}/ask` `{lang, question?, allow_ai}` | analysis or answer from the report and public sources, with citations |
| `POST /api/speech` `{text, allow_ai}` | WAV audio, up to 3000 characters |
| `GET /api/trends` | values across dated reports |
| `GET /api/glossary?q&category&type` · `/entry?id=` · `/topics?q=` | word search; sourced profile; MedlinePlus topics |
| `GET /api/medicines?q&by&page` · `/api/medicines/{rxcui}` | RxNorm search; label profile |
| `POST /api/medicines/{rxcui}/report` `{lang, allow_ai}` | nine-section medicine report written by AI from one US label only; sections the label lacks stay empty; returns sources, jurisdiction, label date and the 112 emergency line; cached per label and language |
| `POST /api/medicines/{rxcui}/ask` `{question, lang, allow_ai}` | answer to one question from that label only, citing label sections |
| `POST /api/medicines/resolve` `{name, allow_ai}` | for a brand no list knows: AI suggests usual ingredients, only ones RxNorm confirms are kept; marked as a guess |
| `POST /api/interactions` `{medicines, conditions?}` | label-based interaction check, quoting the labels |
| `GET /api/research/papers` · `/trials` | PubMed, ClinicalTrials.gov |
| `POST /api/translate` `{text, lang, names?, allow_ai}` | plain words for public source text |
| `POST /api/ask` `{question, lang, allow_ai}` | answer citing fetched sources |
| `POST /api/explain` `{kind, ref, lang, allow_ai}` | explanation of a term, medicine label, paper or trial |
| `GET`, `POST`, `DELETE /api/library/{term,medicine,paper,viewed,search}` | saved items and history |

Limits: 40 AI requests an hour and 150 public-source lookups per ten minutes per person; uploads 20 an hour.
