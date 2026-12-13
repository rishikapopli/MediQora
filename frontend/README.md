# MediQora web

The landing page and product preview. Frontend only: no accounts, uploads, network
calls or AI. Every person, lab and result shown is fictional.

    npm install
    npm run dev      # local preview
    npm run build    # type-check and production build

## Design

Plum carries the brand, porcelain gives air, lavender adds depth and coral is the
warm voice. Instrument Serif for headlines, DM Sans for everything else, both
served from this project. All artwork is drawn in code (`components/ui/Art.tsx`).
Tokens are in `src/index.css`. The first design is kept in
`../design/archive/v1-annotated-record/`.

## Structure

    src/data/        sample data and its types
    src/services/    the seam where API calls will replace the sample data
    src/components/
      brand/  ui/    logo and shared controls
      product/       product mockups (explain, compare, research, prepare)
      sections/      page sections, navigation and dialogs

## Before this goes public

- Terms and privacy text are short placeholders for a preview, not legal documents.
- The privacy section describes how the product is being designed, not what exists.
- Medical wording and the MedlinePlus links need review by a clinician.
