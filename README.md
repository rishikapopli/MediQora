# MediQora

Medical information, made human. Understand. Compare. Research. Prepare.

    frontend/   the website (React, Vite, TypeScript, Tailwind)
    backend/    the API (Python): reports, translation, glossary, medicines, research
    design/     logo files, landing page concepts and the first design

Run the website:

    npm --prefix frontend install
    npm --prefix frontend run dev

The backend has its own setup in [backend/README.md](backend/README.md). The website
needs it running for everything after the landing page.

- [docs/AUDIT.md](docs/AUDIT.md): reports, translation and AI
- [docs/KNOWLEDGE.md](docs/KNOWLEDGE.md): MediGlossary and MediDrug, including deployment and known limits
