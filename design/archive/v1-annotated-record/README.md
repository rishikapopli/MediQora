# MediQora web

The landing page and product preview. Frontend only: no accounts, uploads, network
calls or AI. Every person, lab and result shown is fictional.

    npm install
    npm run dev      # local preview
    npm run build    # type-check and production build

## Design: the annotated record

Warm paper, forest ink and one highlighter. The idea running through the page is
that every explanation stays joined to the line of the report it came from.
Tokens are in `src/index.css`. Type is Newsreader, Instrument Sans and IBM Plex
Mono, all served from this project rather than a third party.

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
