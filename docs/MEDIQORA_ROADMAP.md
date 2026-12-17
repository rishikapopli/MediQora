# Roadmap

Written 15 December 2026. Order is by what blocks real use.

## Working now

Sign-up and log-in with email and password, a profile and settings page, a Home overview with upload, encrypted reports, reading of printed blood reports from PDF and pictures (any orientation), per-value "needs checking" with a manual correction, analysis against the lab's own range, trends, MediGlossary, MediDrug, interaction checker (label based), research explorer, saved items, questions for the doctor, light and dark themes, English/Hindi/Punjabi explanations (when the AI key works), read-aloud with browser or AI voice.

## Before real people use it

1. **Replace the rejected Gemini key**, then re-run the live checks in English, Hindi and Punjabi and have a fluent reader and a clinician review a set of explanations.
2. **Password recovery.** There is none: a forgotten password loses the account. Options: recovery codes shown at sign-up (no email needed), or email reset once the host can send email. A mobile-code sign-in needs a real SMS provider under India's DLT rules and is not in use.
3. **Run the deployment.** Build `deploy/` on a real server with HTTPS, set the key, restore a backup there, watch `/api/health`. Needs the owner's approval and a paid host.
4. **Browser tests** run with `npm run test:e2e` (they use a stubbed backend). A pass against a real server has not been done.
5. **Security review** by someone independent, a lawyer's reading of the DPDP Act 2023 duties (consent, notices, deletion, breach reporting), a scan of dependencies, and a fuzzing pass over the file readers.
6. **Clinician review** of the urgent limits, glossary text, the catalogue of tests and units, and the AI instructions.

## Reading reports better

- Handwriting and non-English printed reports (Hindi, regional languages): not supported; would need a different reader and a real test set.
- Tables without a name-value-range line, reports with value and range in separate columns far apart, and multi-page reports with repeated headers: only the layouts in the test set are covered. Collect real (consented) samples to measure.
- Tell the person which page a value came from, and highlight the line on the page preview.
- Prescriptions: medicines are matched to composition only; brand names are not recognised.

## Product

- Report analysis of non-blood documents sends redacted text without a preview step; add one.
- Session list and "log out everywhere"; idle timeout.
- Family profiles: out of scope for the first version by decision.
- Doctor-facing accounts: not built.
- Error tracking and alerting beyond logs; a dashboard for AI cost.
- Several servers need PostgreSQL and object storage instead of SQLite and local files.
