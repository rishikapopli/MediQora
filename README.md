# MediQora

Medical information, made human. Understand. Compare. Research. Prepare.

MediQora helps a person in India read their own medical documents. It explains in plain English,
Hindi and Punjabi; it does not diagnose or prescribe. Each explanation is built from the document
or a cited public source. The first version is for one person's own records.

    frontend/   the website (React 19, Vite, TypeScript, Tailwind) and its tests
    backend/    the API (Python 3.12, SQLite): accounts, reports, glossary, medicines, research, AI
    deploy/     templates for a server (Caddy, systemd, backup: not yet run on a real server)
                and a Docker image for the free demo (deploy/demo/)
    docs/       architecture, API, security, roadmap
    design/     logo files and earlier design directions

## What is in the app

After signing up, a person has:

- **Home**: add a document (photo or PDF), see the latest result at a glance, and jump to the other parts.
- **Reports**: every document as a card, with the page, each result against the lab's own range, a plain explanation and questions to ask the doctor. Explanations can be read aloud.
- **Trends**: how a test changes across dated reports.
- **Medicines** (MediDrug): official label information, a nine-section AI-written report built only from that label (with sources, label date and the 112 emergency number), a medicine-specific Ask AI, a short list of common Indian brands plus an AI suggestion marked as a guess for brands it does not list, and a check of medicines together. The reports come from US FDA labels: a US label is not proof that an Indian brand has the same formulation.
- **Glossary** (MediGlossary): medical words in English, Hindi or Punjabi, one language at a time, with sourced profiles and read-aloud. Medicine and glossary pages can also be explained by AI on request.
- **Questions** and **Saved**: questions for the doctor, and words, medicines or papers kept for later.
- **Profile and settings** (open your name at the bottom of the sidebar): details, explanation language, light or dark appearance, change password, log out, delete account.

## Run it on your computer

You need Node 20+, Python 3.12 and Tesseract (`brew install tesseract`).

    # terminal 1: the API on http://127.0.0.1:8787
    cd backend
    python3.12 -m venv .venv && .venv/bin/pip install -r requirements.txt
    cp .env.example .env            # add GEMINI_API_KEY for AI explanations, translation and voice
    .venv/bin/python -m mediqora

    # terminal 2: the website on http://localhost:5173
    cd frontend
    npm install
    npm run dev

Accounts use an email address and a password (the mobile number given at sign-up is kept as
a record and is not used to sign in). Nothing is emailed, so no email service is needed, and
there is no "forgot password" yet. Without a Gemini key everything works except AI
explanations, translation and voice, which say they are off. If the AI voice is busy or off,
the Listen button uses the voice built into your computer when it has one for the language.

Your own keys go only in `backend/.env`, which git ignores. Never put a key in the frontend.

## Tests

    cd backend  && .venv/bin/python -m pytest -q       # API, reading reports, security, production settings
    cd frontend && npm test                             # screens with a stubbed backend (Vitest + Testing Library)
    cd frontend && npx playwright install chromium && npm run test:e2e   # real browser, three screen sizes

The browser tests start the website with a stubbed backend, so they need no API key.

## Free demo deployment

The website runs on Vercel and the API on Render's free plan, as described in `render.yaml`,
`frontend/vercel.json` and `deploy/demo/Dockerfile`. This is for showing the app, not for real
users: the free plan erases accounts and reports whenever the service restarts, and it sleeps
when idle. A real deployment is described in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

The deployed website counts visits with Vercel Web Analytics (`@vercel/analytics`). It sends only the home
address, never a screen inside the app, a search or anything from an account, and it does nothing on your
own computer. Switch it on in the Vercel project's Analytics tab; remove `<Analytics />` from
`frontend/src/main.tsx` to drop it.

## Design lab

Six experimental website concepts live at `#/design-lab` (for example `http://localhost:5173/#/design-lab`). They are separate from the real app, use only invented sample data, and are loaded on demand. Code: `frontend/src/design-lab/`. The only change outside it is `frontend/src/main.tsx`, which shows the lab for those addresses.

## More

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how the parts fit, what is stored, what leaves the server
- [docs/API.md](docs/API.md): every route
- [docs/SECURITY.md](docs/SECURITY.md): what is protected and verified, and what is not
- [docs/MEDIQORA_ROADMAP.md](docs/MEDIQORA_ROADMAP.md): what works, what does not, what comes next
- [docs/AUDIT.md](docs/AUDIT.md): the audit of 15 December 2026 and what was fixed
- [docs/KNOWLEDGE.md](docs/KNOWLEDGE.md): MediGlossary and MediDrug, including limits
