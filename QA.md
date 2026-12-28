# QA report

Checked 28 December 2026 on Windows with Node.js 24.22.1 and npm 11.19.1.

## Reproduce

Run these commands from the project root with Google Chrome installed.

```sh
npm ci
npm test
npm run test:browser
```

For Edge, set `BROWSER_CHANNEL` to `msedge` before the last command. The browser script runs against a local production preview. It uses a synthetic clipboard event and leaves the system clipboard alone.

## Evidence

| Check | Observed result |
| --- | --- |
| Fresh directory with the lockfile | Offline npm clean install from cache, strict TypeScript build, tests and Chrome browser checks passed |
| Vitest | 106 checks passed across two files, including 43 geographic mappings, 12 company types, India year rollover, cancellation and error precedence |
| Chrome 159 and Edge 159 | Blank and whitespace-only input stayed disabled. Examples, correction by line, keyboard submission, filters, empty filters and pagination passed |
| 12 viewport widths from 320 to 1440 px | No horizontal overflow in the checked containers with a million-character invalid line and mixed identifiers |
| 10,000 entries | 25 entries rendered per page. Filtering 2,500 invalid entries and selecting the first item on page two returned to source line 103 |
| Local timing | One run took 184 ms in Chrome and 342 ms in Edge from check click to visible totals. This excludes pasting and is machine-dependent |
| Accessibility | axe-core reported zero violations in four states per browser. Checked the empty form, desktop and mobile examples, and paginated mobile results |
| Keyboard and semantics | Checked Escape on menus, focus on results, and return to the editor. Chrome’s accessibility tree retained table headers at 320 px |
| Privacy | No network requests observed during the scripted interactions after initial load. External header links were not followed |

## Review against the assignment

| Criterion | Evidence for reviewers |
| --- | --- |
| AI steering · 35 | [AI session transcript](ai-chats/AI-sessions.md) |
| Architecture · 20 | [Module boundaries and data flow](architecture.md) |
| Functionality · 20 | [Rules and examples](validation.md), Vitest and [browser checks](scripts/browser-check.mjs) |
| Presentation · 15 | [Setup and demo](README.md), sample data and line-specific corrections |
| Design · 10 | [Design notes](design.md), desktop table and mobile cards |

## Remaining limits

Chrome and Edge both use Chromium. Physical phones, Safari, Firefox and live screen-reader output were not tested. Automated scans cannot establish full accessibility. Large paste undo behaviour may vary. Format checks cannot establish registration. The 1850 review threshold is a heuristic.

## Public deployment

After cleanup, [deployment 563770a4](https://563770a4.cin-llpin-checker.pages.dev/) replaced the original build. All four files served by the production URL matched the local build byte for byte. Chrome checks at 1366 and 375 px confirmed filtering and selecting the original invalid line for editing.

On 28 December 2026, Chrome opened [the production URL](https://cin-llpin-checker.pages.dev/) at 1366 and 375 px. The page, styles, script and logo loaded. Both widths fit without horizontal overflow. Entering `L17110MH1973PLC019786` and `AAA-1234` returned two valid results, including Maharashtra, 1973, public limited company and “Not encoded” for the LLP.
