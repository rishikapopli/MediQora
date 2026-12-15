# MediQora

Medical information, made human. Understand. Compare. Research. Prepare.

MediQora helps a person in India read their own medical documents. It explains in plain English,
Hindi and Punjabi; it does not diagnose or prescribe. Each explanation is built from the document
or a cited public source. The first version is for one person's own records.

    frontend/   the website (React 19, Vite, TypeScript, Tailwind) and its tests
    backend/    the API (Python 3.12, SQLite): reports, glossary, medicines, research, AI
    deploy/     templates for a server: Caddy, systemd, backup (not yet run on a real server)
    docs/       architecture, API, security, roadmap
    design/     logo files and earlier design directions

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

Sign-in sends a code by SMS on a real server. On your computer there is no SMS sender,
so the code is printed in terminal 1. Without a Gemini key everything works except AI
explanations, translation and voice, which say they are off.

## Tests

    cd backend  && .venv/bin/python -m pytest -q       # API, reading reports, security, production settings
    cd frontend && npm test                             # screens with a stubbed backend (Vitest + Testing Library)
    cd frontend && npx playwright install chromium && npm run test:e2e   # real browser, three screen sizes

The browser tests have been written but not yet run: the Chromium download needs doing once.

## Design lab

Six experimental website concepts live at `#/design-lab` (for example `http://localhost:5173/#/design-lab`). They are separate from the real app, use only invented sample data, and are loaded on demand. Code: `frontend/src/design-lab/`. The only change outside it is `frontend/src/main.tsx`, which shows the lab for those addresses.

## More

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how the parts fit, what is stored, what leaves the server
- [docs/API.md](docs/API.md): every route
- [docs/SECURITY.md](docs/SECURITY.md): what is protected and verified, and what is not
- [docs/MEDIQORA_ROADMAP.md](docs/MEDIQORA_ROADMAP.md): what works, what does not, what comes next
- [docs/AUDIT.md](docs/AUDIT.md): the audit of 15 December 2026 and what was fixed
- [docs/KNOWLEDGE.md](docs/KNOWLEDGE.md): MediGlossary and MediDrug, including limits
