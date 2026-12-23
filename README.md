# CV Parser & Editor

A full-stack app for uploading a text-based PDF CV, reviewing the parsed sections, editing the content, saving a local draft, and printing a clean single-column CV to PDF.

## Features

- PDF upload with drag-and-drop and file picker; files are limited to 5 MB.
- Clear validation for unsupported files, oversized files, unreadable PDFs, and PDFs without extractable text. Scanned PDFs are not OCR-processed.
- Text extraction groups PDF text by page coordinates before parsing, which helps with PDFs whose internal text order differs from the visual order.
- Rules-based parsing with an optional LLM fallback. LLM output is validated using the shared Zod schemas before it is returned.
- Sections for contact, summary, experience, education, skills, projects, and certifications.
- Section editors support editing, adding, and removing entries. Experience entries can be reordered.
- Drafts are stored in browser localStorage when the user clicks **Xong**. The saved draft is restored after reload in the same browser.
- A single-column CV preview and browser print flow for saving as PDF. The current template uses Be Vietnam Pro through `next/font`.
- Section confidence scores and parser warnings are shown for review.

## Architecture

```text
apps/
  api/       Express API: PDF extraction, parsing, optional LLM fallback
  web/       Next.js app: upload, editor, preview, local draft, print
packages/
  shared/    Zod schemas, TypeScript types, and shared constants
```

The web app sends uploads to the API. The API extracts PDF text, parses it into the shared CV schema, and returns the CV with parsing metadata. The browser stores edits locally; no database is required.

## Requirements

- Node.js 20.11 or newer
- npm

## Run locally

Install dependencies from the repository root:

```bash
npm ci
```

Copy the example environment files:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

On Windows PowerShell:

```powershell
Copy-Item apps/api/.env.example apps/api/.env
Copy-Item apps/web/.env.example apps/web/.env.local
```

Set the web API URL in `apps/web/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

Start the API and web app in separate terminals from the repository root:

```bash
npm run dev:api
```

```bash
npm run dev:web
```

Open `http://localhost:3000`. The API health endpoint is `http://localhost:4000/api/v1/health`.

The LLM fallback is optional. To enable it, set `LLM_BASE_URL`, `LLM_API_KEY`, and `LLM_MODEL` in `apps/api/.env`. Keep real keys out of the repository. Rules parsing and automated tests work without provider credentials.

## Scripts

Run from the repository root:

```bash
npm run lint
npm run typecheck
npm run test
npm run test:unit
npm run test:integration
```

The root `test` command runs the API unit and integration tests. PDF fixture tests use the sample PDFs committed under `apps/api/tests/fixtures/`.

## API

### `GET /api/v1/health`

Returns API status, the upload size limit, and supported section names.

### `POST /api/v1/parse`

Accepts `multipart/form-data` with a PDF file in the `file` field. Returns parsed CV data and metadata including parser source, page count, warnings, processing time, and confidence per section.

## Decisions and trade-offs

- **Rules first, optional LLM fallback:** Rules keep the default path free, deterministic, and testable. A configured LLM can help with less predictable layouts, but it adds network latency and provider configuration.
- **Coordinate-based text ordering:** PDF text items are grouped by their vertical and horizontal positions to better match the visual reading order in designed PDFs. This works best for single-column CVs; complex multi-column layouts can still be ambiguous.
- **Local draft storage:** localStorage keeps the app simple and requires no database. Drafts stay in the current browser and are not synced between devices.
- **Browser print for PDF export:** `window.print()` uses the browser's font rendering and Save as PDF support, including Vietnamese glyphs. The user selects Save as PDF in the print dialog. Pagination preview is being refined and can differ by browser print settings.
- **No OCR:** scanned/image-only PDFs are reported as unsupported because OCR is outside the current implementation.

## Tests and CI

The API has parser and PDF fixture unit tests, LLM fallback unit tests with mocked requests, and API integration tests. GitHub Actions at `.github/workflows/ci.yml` runs install, lint, typecheck, and tests on pushes and pull requests targeting `main`.

## Deployment

To deploy the API manually on Render, create a **Web Service** from this repository with the repository root as the root directory and use:

- Build command: `npm ci && npm run build:shared && npm run build -w @cv/api`
- Start command: `npm run start -w @cv/api`
- Health check path: `/api/v1/health`
- Environment variable `ALLOWED_ORIGIN`: the deployed Vercel frontend URL

Optional LLM variables can be left unset; add `LLM_BASE_URL`, `LLM_API_KEY`, and `LLM_MODEL` only when enabling the LLM fallback.

To deploy the frontend on Vercel, import the same repository as a new project and set:

- Root Directory: `apps/web`
- Build Command: `cd ../.. && npm run build:shared && npm run build -w @cv/web`
- Environment variable `NEXT_PUBLIC_API_URL`: the public Render API base URL, without `/api/v1`

After Vercel creates the production domain, update Render's `ALLOWED_ORIGIN` to that exact frontend origin (for example, `https://your-project.vercel.app`) and redeploy the API. Verify the API at `https://<render-service>.onrender.com/api/v1/health`.

## Next steps

- If an on-screen paginated preview is revisited, compare its page breaks with the browser print output.
- Add deployment automation and publish a hosted URL.
- Finish the video walkthrough for the application submission.
- Improve extraction for multi-column CVs and linked text whose actual URL is hidden in PDF annotations.
