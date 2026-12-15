# Audit, 15 December 2026

Run on this computer against an empty test database and a second copy of the website. Earlier audit notes were not relied on.
Live checks used invented people and the repository's sample report. The AI could not be tested live: see "Blocked".

## Works (checked live and by tests)

- Sign-up, sign-in, logout, delete account; wrong codes locked out after five tries; a code works once.
- Upload of the sample PDF: all ten values, units and printed ranges read correctly; date, age and sex found; preview and original file returned.
- Analysis against the lab's own ranges, glossary links for the report, saved items, questions.
- MediGlossary: local word list (151 words) in three languages. MediDrug: real RxNorm results (paracetamol, atorvastatin). Interactions: real label data for warfarin plus aspirin. Research: real PubMed papers and ClinicalTrials.gov studies.
- Another person's report ids return 404 for read, file, preview, analysis, patch and delete. Every module returns 401 without a session.
- Disguised, empty, oversized and wrong-type uploads are refused with a clear message. A forged origin is refused (403). Form posts are refused (415).
- Dark and light themes on the landing page, sign-in pages and all ten dashboard pages: no text below the contrast guideline on solid backgrounds (checked by script), no sideways scrolling at 375, 768 and 1440 pixels.

## Fixed in this pass

| Problem found | Fix |
|---|---|
| Photos taken sideways or upside down (and any phone photo with an orientation tag) returned **no results at all** | Orientation tag applied; pages turned to the way up that Tesseract reads best; tests for all four turns and the tag |
| Tilted pages only corrected up to 4 degrees; a 12-degree tilt gave wrong values (flagged, but 2 of 10 wrong) | Search to 15 degrees in two passes |
| The app did not say why a value was uncertain, or that you had confirmed it | The analysis carries `review` and `confirmed`; the card lists the reasons in plain words and says "Checked by you" |
| A rejected AI key was reported as "AI service busy" | 401 and 403 now say the server's key was refused (503), so the owner knows to fix the key |
| The glossary search did not need sign-in while every other module did | Now signed-in only |
| Sign-in screen always said no text message is sent | Says what is true, from `/api/status` |
| Server could only be started by the development script (key in the data folder, console codes, no HTTPS setting) | `mediqora.wsgi` for gunicorn: refuses to start in production without https origins, a 64-character key and a real SMS provider |
| No backup, usage count or health check that checks the database | `mediqora.backup`, `mediqora.usage`, `/api/health` (503 if the database is unreadable) |
| Light-mode muted text slightly below contrast guideline (4.4:1) | Darkened |
| No dark mode on the signed-in pages' auth desk strip; theme did not follow later system changes | Fixed |
| No frontend tests | 37 Vitest tests; 9 Playwright specs written |

## Blocked or not verified

- **The Gemini key in `backend/.env` is rejected by Google (HTTP 401, "API key not valid")** at the time of the audit. Every AI feature (explanations, translation, report analysis, voice) therefore failed in live checks. The Hindi and Punjabi output could not be re-verified. The checks that guard AI answers (numbers, units, names, script) were verified with test doubles only. Replace the key and re-run the checks.
- Playwright browser tests have not been run: no Chromium is installed here and downloading one needs approval.
- Real SMS delivery: no provider account.
- Deployment: nothing was deployed or run on a server. `deploy/` files are templates.
- Handwriting and non-English pictures are not read.
- Blurred photos: values are read, but 8 of 10 were flagged for checking (the safe outcome). A 12-degree tilt, a 300-pixel-wide photo and heavy blur still produce a few wrong values, always flagged in the tests that were run.
- Reference ranges are the ones printed on each report. The urgent limits in `interpret.py`, the glossary wording and every AI explanation need a clinician's review.

## Gaps remaining

See `docs/MEDIQORA_ROADMAP.md`.
