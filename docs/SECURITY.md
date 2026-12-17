# Security and privacy

Status on 15 December 2026. "Tested" means an automated test or a live check on this computer.
Nothing here is a compliance claim: MediQora has had no external security review and is not certified under any regulation.

## Verified

| Area | What is true | Evidence |
|---|---|---|
| Sign-in | Email address plus password. Only a salted scrypt hash is stored, inside the encrypted profile. 8 wrong tries per account per 15 minutes and 60 per address per hour. The same message for a wrong password and an unknown email; sign-up does say when an email already has an account. No password reset and no email check | tests |
| Sessions | 256-bit random token, stored only as a SHA-256 hash, 7 days. Cookie is HttpOnly and SameSite=Strict, and Secure when `MEDIQORA_ENV` is not development. Logout deletes the session | tests, live |
| Authorization | Every report, file, preview, analysis, question and saved item is looked up by the signed-in owner. Another person's id returns 404. Every module requires sign-in | tests, live cross-account check |
| Stored data | Profile (name, number), questions, reports, AI explanations, saved items and uploaded files are encrypted with AES-256-GCM, bound to their owner. The phone number is also kept as a keyed hash for lookup | code, tests |
| Deleting an account | Removes the user, sessions, reports, saved items and uploaded files | tests |
| Uploads | PDF, PNG or JPEG only, checked by content as well as type; 10 MB; 10 pages; unusual picture sizes refused; read in a temporary folder that is removed at once; wrong, empty and disguised files return clear errors | tests, live |
| Cross-site requests | Cookie is SameSite=Strict; non-GET requests from an unknown origin are refused; bodies must be JSON | tests, live |
| Keys | AI keys are read on the server only. The built website contains no key (checked by searching the build) | live |
| Logs | No request lines. Errors log only the kind of failure, never report text, numbers or codes | code, tests |
| AI use | Nothing is sent to an AI service without `allow_ai: true` from the person, and not more than 40 times an hour | tests |
| Blood reports to AI | Only recognised test names, numbers, units, ranges, age, sex and the pregnancy answer are sent | tests |
| AI answers | Rejected if they add numbers or medicine doses, or if a translated line changes a number, unit or medical name | tests |

## Not true, or not verified

- **Removing personal details can miss things.** Prescriptions and notes are sent as text with recognised details removed (names after labels, titles, phone, e-mail, ID shapes). The person reviews the text first. Unlabelled addresses, free-text names and unusual layouts can get through. Do not call it anonymised.
- **Accounts use an email address and a password.** Only a salted scrypt hash of the password is stored, inside the account's encrypted profile; it is never exported or logged. Logging in is limited to 8 wrong tries per account per 15 minutes and 60 per internet address per hour. The email address is not verified (nobody is emailed), so someone could sign up with an address that is not theirs, and **there is no way to reset a forgotten password**. The mobile number given at sign-up is kept as a record and is not used to sign in.
- **Real SMS has not been tried.** `sms.py` has a MSG91 sender built from secondary sources, tested only with a fake transport. India requires a registered sender ID and a DLT-approved template before any provider will deliver OTPs. Before launch, test with a real number and confirm the request format against the provider's current documentation. Until then, sign-in on a server will not work.
- The encryption key is a file in the data folder in development. On a server it must come from `MEDIQORA_KEY`, held outside the server too (the server refuses to start in production without it). Key rotation is not implemented.
- Encrypted backups hold the same protection but are only as good as where they are kept. Restoring has been tested on a test copy, not on a real server.
- No session list or "log out everywhere"; sessions are not tied to a device; no idle timeout.
- Rate limits for addresses depend on `MEDIQORA_TRUST_PROXY` being set correctly behind a proxy; wrong settings make every visitor look like one address.
- Uploaded PDFs and pictures are parsed by third-party libraries (pdfplumber, pdfium, Pillow, Tesseract, RapidOCR). Size, page and pixel limits exist, but they have not been fuzzed.
- The text returned by public sources and AI is shown as text, but no browser-side content security policy is enforced by the app itself; the template in `deploy/Caddyfile` adds one and has not been tried on a live server.
- Dependencies have not been audited with a vulnerability scanner (`npm audit` reported none at install time; no Python scanner was run).
- Health information is sensitive personal data. Indian data protection law (the DPDP Act 2023 and its rules) and any hospital or clinical rules have not been reviewed by a lawyer.

## What leaves the server

| To | What | When |
|---|---|---|
| Gemini (Google) | Blood results as described above; document text with recognised details removed; text to be read aloud; public source text | Only after the person allows it for that action |
| Claude (Anthropic) | The same, only if `ANTHROPIC_API_KEY` is set and Gemini fails. Never tried with the real service | Same |
| Vercel Web Analytics (demo website only) | That the home address was opened, with country, browser and device. The page address is cut off at `#` and `?` in the browser first, so no screen, search, id or report detail is sent. Not sent when running with `npm run dev` | On each visit to the deployed site |
| RxNorm, DailyMed/openFDA, MedlinePlus, PubMed, ClinicalTrials.gov | The words someone searched for, and public identifiers | When they search or open a profile (signed in only) |

Original files are never sent anywhere, and nothing personal is sent to the public sources. Report text goes to an AI service for translation (after a preview the person can edit) and for the analysis of documents that are not blood reports (with recognised details removed, but without a preview step: a gap).

## Setting up a server safely

See `docs/ARCHITECTURE.md` and `deploy/`. Minimum: HTTPS, `MEDIQORA_ENV` unset, `MEDIQORA_KEY` and a copy of it elsewhere, `MEDIQORA_ORIGINS` as https addresses, a real `MEDIQORA_SMS`, `MEDIQORA_TRUST_PROXY=1` only behind your own proxy, daily `deploy/backup.sh`, and `/api/health` watched by an uptime monitor.
