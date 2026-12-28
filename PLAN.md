# FileSure CIN and LLPIN checker

**Deployed** on [Cloudflare Pages](https://cin-llpin-checker.pages.dev/). See [local and public QA results](QA.md). Careers submission remains separate.

## Proposed experience

Use the supplied FileSure Compliance Check and homepage screenshots as visual references. Follow [Option A](design.md) with results below the editable input.

Start with a labelled paste box, one example of each format, a “Try examples” action and a “Check numbers” button. Keep the button disabled for empty or whitespace-only input. After checking, show totals and a filter for errors. Preserve input order, duplicates and original line numbers so users can correct the source list.

## What the checker can tell users

- **CIN** — Read the example as `L | 17110 | MH | 1973 | PLC | 019786`. It indicates a listed public limited company registered in Maharashtra, incorporated in 1973. Check each segment and explain errors precisely, e.g. “Line 4 — Year must contain four digits. Found 19A3.”
- **LLPIN** — Expect three letters, a hyphen and four digits, e.g. `AAA-1234`. Show LLP as the entity, “Not encoded” for state and year, and “Not applicable” for company fields such as listing status.
- **Validity** — Use Valid, Invalid and Needs review as defined in [decision 006](decisions.md). Check format only. Trim surrounding whitespace, accept lowercase and skip blank lines.

Research starting points include the [FIU-India format guide, p. 70](https://fiuindia.gov.in/pdfs/quicklinks/User_Manual_Reports_FINGate_Portal.pdf#page=70), [Delhi government ASI manual, p. 23](https://des.delhi.gov.in/sites/default/files/DES/generic_multiple_files/asi_manual_2022-23.pdf#page=23) and [LLPIN format reference](https://datagalactica.com/blog/llpin-number-format-check-india). The government guides disagree on FLC. Check real records for ambiguous, legacy and OPC codes before finalising the mappings.

## Decisions

Bold options are approved. See the [decision log](decisions.md) for the rationale.

| Decision | Option | Advantage | Tradeoff |
| --- | --- | --- | --- |
| Data | **Browser-only decoding** | Instant, private, no credentials | Cannot confirm existence or enrich LLPs |
| | Registry API through a backend | Can confirm records and retrieve LLP details | Needs authorised access, latency handling and possibly fees |
| Stack | **React, TypeScript and Vite** | Share typed results across interactive views | Extra dependency and setup |
| | TypeScript and Vite | Small static build with a separately testable parser | Manual UI state updates |
| Results | **Desktop table and mobile cards** | Easy comparison on laptops and readable on phones | Two layouts to test |
| | One scrollable table | Consistent columns and less code | Phone users may miss fields offscreen |
| Hosting | **Cloudflare Pages direct upload** | Free static hosting without publishing source | Manual updates and account access |
| | GitHub Pages | Reproducible deployments from Git | Requires repo setup and base-path configuration |

## Original time budget

1. **25 min** — Verify visual references and code mappings. Record assumptions, AI prompts and corrections as we go.
2. **45 min** — Build a pure per-line parser and batch processor. Test both supplied examples, invalid segments, leading zeroes, future years, unknown codes and mixed input.
3. **65 min** — Build the responsive page with keyboard controls, accessible errors, paginated results and chunked processing for large pastes.
4. **30 min** — Check phone and laptop layouts, empty input, a very long line and 10,000 mixed rows. Verify totals, line numbers and responsiveness. Document setup, evidence and limitations.
5. **15 min** — With deployment approval, publish the production build and test both examples on the public URL. Leave the careers submission to the applicant.
