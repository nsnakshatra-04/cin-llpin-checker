# CIN checker architecture

React manages the input, active batch and results. Plain TypeScript handles decoding. See [decisions.md](decisions.md) for design tradeoffs.

## Project map

| Path | Responsibility |
| --- | --- |
| `index.html` → `src/main.tsx` → `src/App.tsx` | HTML container, React startup and page composition |
| `src/validation/decode.ts` | Synchronous single-line decoder, field checks and India calendar year |
| `src/validation/batch.ts` | Asynchronous batch processing, counts, progress and cancellation |
| `src/validation/types.ts` | Shared result, issue, row and status types |
| `src/validation/reference/codes.ts` | State and company-type mappings backed by [validation.md](validation.md) |
| `src/components/Results.tsx` | Status filters, pagination and line selection for both screen layouts |
| `src/components/Header.tsx`, `Example.tsx`, `Icon.tsx` | Navigation, a decoded sample CIN and local SVG icons |
| `src/styles/global.css` and adjacent `*.module.css` files | Shared variables and component-specific responsive styles |
| `tsconfig.json` and `vite.config.ts` | Strict type checking and the React build plugin |

The app calls `checkBatch(input, options)` and receives a promise for a `Batch` containing rows and counts. The processor skips blank lines and calls `decode(input, currentYear)` once per entry. Each row preserves the original text, one-based line number and zero-based start offset. Selecting a result uses that offset and the original line length to highlight it directly in the editor. The optional `currentYear` defaults to the year in India, captured once per batch.

The processor yields to the event loop every 500 source lines when more remain. The `onProgress` callback receives the processed line count including blank lines. Editing the input aborts pending work via AbortController and clears stale results. Filtering and pagination reuse the completed rows in memory.

## System boundary

Vite builds the static site into `dist/` for Cloudflare Pages Direct Upload. The browser processes identifiers locally without a backend, database or registry API. The app keeps the input and results in memory and makes no lookup requests.

## How a paste becomes results

1. **Input** captures one identifier per line. The batch processor preserves the original text and line number, trims surrounding spaces, normalises case and skips blank lines. Duplicate lines stay separate.
2. **Validation** routes each candidate to a CIN or LLPIN parser. Each parser accepts a string and returns decoded fields and specific issues independently of the UI. Unrecognisable input gets a row-level explanation.
3. **Reference tables** map CIN state and company-type codes to labels. Keeping mappings separate from parsing makes code updates reviewable. Unconfirmed codes should be flagged for review.
4. **Results** use the same row data for counts, filters, desktop tables and mobile cards. Processing in chunks keeps the page responsive. Pagination limits the number of rows rendered at once.

## Meaning of a result

Each row has one status. A definite error produces **Invalid**. Otherwise, unresolved codes or ambiguous information produce **Needs review**. All remaining rows are **Valid**. The parser supplies this status to both views and the summary counts. Retain all issues and any fields that can be decoded reliably.

A CIN can encode listing status, registered state, year and company type. An LLPIN identifies an LLP but does not encode state or year. Company listing status and company type do not apply to LLPs. No result establishes that an entity exists or is active.

## Verification

The [validation research](validation.md) collects field rules, evidence, unresolved code mappings and candidate test cases.

Run `npm test` after [setup](README.md). The adjacent `decode.test.ts` checks the documented examples, error precedence and year boundaries. It reads the Markdown tables as test fixtures only. The `batch.test.ts` suite covers duplicates, mixed line endings, cancellation, a million-character line and 10,000 mixed entries.

Run `npm run test:browser` to build and preview the production bundle on loopback. The [browser script](scripts/browser-check.mjs) uses Playwright Core to drive a locally installed browser and injects axe-core only during testing. It closes the preview server and browser on completion. See [QA.md](QA.md) for coverage and limitations.
