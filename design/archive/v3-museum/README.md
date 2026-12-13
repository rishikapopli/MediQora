# MediQora web

The landing page and product preview. Frontend only: no accounts, uploads, network
calls or AI. Every person, lab and result shown is fictional.

    npm install
    npm run dev      # local preview
    npm run build    # type-check and production build

## Design

The page is a museum of one person's health: an entrance, then five rooms. Plum,
porcelain, lavender and coral, with espresso, clay, moss and oat for room walls.
Instrument Serif and DM Sans, served from this project. All artwork is SVG or CSS
(`src/components/art/`). Tokens are in `src/index.css`.

Earlier designs are kept in `../design/archive/`.

## Structure

    src/components/
      brand/  ui/    logo and shared controls
      art/           exhibits and the two illustrated people
      rooms/         navigation, each section of the page, and dialogs

Sample values live at the top of the room that shows them.

## Before this goes public

- Terms and privacy text are short placeholders for a preview, not legal documents.
- The privacy section describes how the product is being designed, not what exists.
- Medical wording needs review by a clinician.
