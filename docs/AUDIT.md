# Implementation audit, 14 December 2026

## What exists and works
- Report reading (PDF text; Tesseract checked by RapidOCR for pictures) and masking.
- Mobile-code sign-in, sessions, rate limits, AES-256-GCM storage, export and delete.
- Upload, flags against the printed range, comparison between dated reports.

## Broken or missing
| Area | Gap |
|---|---|
| Sample data | Signed-out dashboard shows an invented person, reports and visit date (`data.ts`, `Today`, `Reports`, `Trends`) |
| AI | Claude only, package not installed, no key: nothing AI-written has ever run |
| Document types | Only blood tests; prescriptions and notes are refused and their text is not kept |
| Translation | None. No endpoint |
| Unknown tests | Rows outside the 46 known tests are silently dropped |
| Interpretation | No meaning, causes, symptoms or next steps; no urgent flag; no related results; no pregnancy factor |
| Glossary, medicines | Hard-coded in the frontend; glossary is English only |
| Voice | Browser voices only, on the landing page and sample screens; this Mac has no Punjabi voice |
| Original file | Stored but cannot be retrieved |
| Errors | Questions and language saves fail silently |

## Missing endpoints
`GET /api/glossary`, `GET /api/medicines`, `GET /api/status`, `GET /api/reports/{id}/file`,
`GET /api/reports/{id}/translation-preview`, `POST /api/reports/{id}/interpret`,
`POST /api/reports/{id}/translate`, `POST /api/speech`.

## Limits that remain by design or for now
- Handwriting is not read. Pictures are read in English only.
- Pictures and files are never sent to an AI service; only text you can review first.
- Medical content (ranges for urgency, glossary, AI wording) needs a clinician's review.
