# MediQora web

The landing page and product preview. Frontend only: no accounts, uploads, network
calls or AI. Every person, lab and result shown is fictional.

    npm install
    npm run dev      # local preview
    npm run build    # type-check and production build

## Design

One made-up report is followed down the page: the first screen, how it works,
explanations, change over time, the visit page, doctors, privacy and about. The
guide (`src/components/character/Guide.tsx`) appears along the way.
Plum, peach, porcelain, lavender and coral;
Instrument Serif and DM Sans, served from this project. All artwork is SVG or CSS.
Tokens are in `src/index.css`.

Earlier designs are kept in `../design/archive/`.

## Structure

    src/components/
      brand/  ui/    logo and shared controls
      character/     the guide, in four poses
      hero/          the first-screen scene and its four chapters
      sections/      navigation, each section of the page, sample values and dialogs

Shared sample values are in `src/components/sections/sample.ts`.

## Pages

`#/login` and `#/start` (`src/components/auth/`) sign in with a mobile number and code.
`#/app` (`src/components/app/`) needs a session and shows only the signed-in person's data:
documents, explanations, MedTranslate, trends, medicines, glossary, questions and settings.
There is no sample data in the dashboard; `src/api.ts` is the only door to the backend.

    cd ../backend && .venv/bin/python -m mediqora

Without it, sign-in says the backend is not running. The sample values on the landing page
are illustrations only.
