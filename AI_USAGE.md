# AI Usage Notes

This document records how AI and LLMs were used **during development** and **in the product architecture** of **CV Parser & Editor**.

---

## 1. AI in the product architecture (runtime)

- **Hybrid model (rules first + LLM fallback):**
  - By default, the system prefers the **rules-based parser** (`sections.parser.ts`) for fast, zero-cost, deterministic results on commonly structured CVs.
  - It falls back to an LLM only when harder context needs to be handled, such as non-standard section names, varied fields of study, or layouts that do not follow common patterns.
- **Output validation:**
  - Returned data is constrained by the shared schemas in `@cv/shared` (`cv.schema.ts`, `api.schema.ts`).
  - The response includes `meta.source` and `meta.confidence` so the UI can show which parser was used and flag sections the user may want to review.
- **Security and privacy:**
  - API keys and `.env` files are not committed to the repository.
  - The CV files used for automated tests (`apps/api/tests/fixtures/`) are anonymized samples and do not contain real personal information.

---

## 2. AI during development

AI assistant tools were used to speed up development in small steps:

- **Frontend scaffolding (`apps/web`):**
  - Set up the Next.js 16 and Tailwind v4 structure with the `Be Vietnam Pro` font for Vietnamese support.
  - Drafted boilerplate for `UploadPanel`, `CvEditor`, `CvPreview`, `lib/api.ts`, `lib/storage.ts`, `lib/validation.ts`, and A4 `@media print` CSS.
- **TypeScript and ESLint debugging:**
  - Addressed the `PDFDocumentProxy$1` type from `unpdf` not declaring a `destroy()` method.
  - Aligned required fields with `@cv/shared` (`isCurrent` in `experience`, `url` in `certifications`).
  - Fixed the React 19 / `eslint-config-next` 16 `react-hooks/set-state-in-effect` warning while restoring `localStorage` and updating draft-save state.
- **Documentation:**
  - Organized the project structure, technical decisions, and setup instructions in `README.md` and `AI_USAGE.md`.

---

## 3. Human review, evaluation, and manual corrections

Important AI-suggested code and logic were checked against real inputs and adjusted before being committed:

- **Finding and fixing a Canva PDF issue:**
  - The initial AI suggestions did not solve Canva's reversed text-stream order. After logging the raw text and comparing it with FlowCV output, the project changed `pdf.service.ts` to group lines and sort them by `(y, x)` coordinates.
- **Refining `education` parsing:**
  - UI testing showed that `Software Engineering` was incorrectly classified as `degree` instead of `field`. The `sections.parser.ts` logic was reviewed and its fallback order adjusted to prefer `field` when a value does not match `DEGREE_HINT_REGEX`, instead of maintaining a long dictionary of study fields.
- **Matching the actual repository structure:**
  - File paths in suggestions were changed from `apps/web/src/...` to `apps/web/...` to match the repository.
- **Reviewing sample data and anonymizing PII:**
  - The three test PDFs (a single-column English CV, a compact Vietnamese CV, and a two-page TopCV CV) were manually reviewed and real personal information was removed before they were added to `apps/api/tests/fixtures/`.
- **Checking the end-to-end flow:**
  - `typecheck`, `lint`, and `test` were run, and the complete **Upload → Edit → Reload and restore draft → Export A4 PDF** flow was exercised manually.

---

## 4. Principles for using AI in this project

- **Understand before merging:** Do not keep code that cannot be explained. Technical decisions such as `(y, x)` coordinate ordering, `window.print()`, and the `field`/`degree` fallback should have clear reasons and trade-offs.
- **Do not depend entirely on AI:** When AI suggests an unnecessarily complex solution (for example, a regex dictionary listing every field of study), choose a simpler and more maintainable approach when it addresses the observed issue.

---

## 5. ChatGPT / Codex (added after the Gemini work)

After the initial work and notes prepared with Gemini, ChatGPT/Codex was used to inspect the current repository, discuss bugs, and continue work on the project:

- **Reviewing code against the brief:** Inspected the monorepo, parser, shared Zod schemas, API, editor, draft storage, CI, and tests to identify implemented and missing requirements.
- **Parser and PDF work:** Helped investigate Canva PDF text-order issues, coordinate-based line grouping, `degree`/`field` classification, project subtitle parsing, and swapped role/company values in work experience.
- **Frontend editor:** Helped split `CvEditor` into section components, change saving from auto-save to saving when **Done** is clicked, and update preview/print presentation.
- **Paginated preview experiment:** Tried integrating Paged.js to display an A4 preview by page. The experiment encountered runtime errors (`contains.call`, `Previewer is not a constructor`, and `nextSibling`) and was removed from the active preview implementation. The current app uses the original HTML preview and the browser's `window.print()` flow. Passing lint, typecheck, or build alone is not treated as proof that browser pagination matches an on-screen preview.
- **Documentation:** Used Codex to draft the root README and add this section based on the repository state. Unverified information, such as a deployment URL, was not invented.

### Example of a suggestion that was corrected

Codex initially described the preview and PDF output as matching, but that had not been confirmed and Paged.js pagination errors still occurred. The Paged.js preview experiment was removed, and the documentation was corrected to describe the browser print flow instead of claiming that an on-screen paginated preview is available. Similarly, an early README said drafts were saved while typing; after saving changed to use the **Done** button, the README was updated to match the actual behavior.

## 6. Review and ownership

AI-generated content is treated as a suggestion and checked against the code and observed behavior before it is kept. Lint, typecheck, and tests are run when needed to verify changes. A successful build confirms that the code compiles; it does not replace opening the app and checking its behavior in a browser.

I am responsible for understanding and explaining the submitted changes, especially the PDF parsing flow, shared schemas, LLM fallback, draft saving, and CV printing/export.
