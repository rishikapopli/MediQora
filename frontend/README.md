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

## Before this goes public

- Terms and privacy text are short placeholders for a preview, not legal documents.
- The privacy section describes how the product is being designed, not what exists.
- The plain-language wording needs review by a clinician.
- Hindi and Punjabi text needs checking by a fluent speaker.
