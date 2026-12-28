# CIN and LLPIN Checker

**[Open the live checker](https://cin-llpin-checker.pages.dev/)**

An independent FileSure take-home project built with React, TypeScript and Vite. It checks mixed lists of CINs and LLPINs locally in the browser. A valid format does not establish registration or active status.

Select **Try examples**, then **Check numbers**. Filter by status and select any result’s line number to correct the original input. Press Ctrl+Enter or Command+Enter in the editor to check again.

The [FileSure logo](https://www.filesure.in/brand/ds-filesure-logo.png) is stored locally for the assignment. No external services receive the pasted list.

## Run locally

Use Node.js 24 with npm. Run `npm ci` once on a fresh checkout or when the lockfile changes. On Windows, stop the project’s running Vite and test processes with Ctrl+C before reinstalling. A locked file can interrupt installation and leave commands such as `vitest` missing.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. For later sessions, run `npm run dev` or `npm test` directly. On Windows, use `npm.cmd` if PowerShell blocks the npm script.

| Command | Purpose |
| --- | --- |
| `npm test` | Run the decoder, reference and batch tests with Vitest |
| `npm run test:browser` | Build and check interactions and accessibility with an installed Google Chrome |
| `npm run test:browser:demo` | Run the same checks in a visible browser with pauses for a walkthrough. The window closes automatically. |
| `npm run typecheck` | Check the TypeScript source and Vite configuration |
| `npm run build` | Type-check and generate the production site in `dist/` |
| `npm run preview` | Serve the most recent production build locally |

## Review the project

See the [AI session transcript](ai-chats/AI-sessions.md) for decisions and corrections and the [QA report](QA.md) for verification and limitations.

Start with the [architecture](architecture.md) and [decision log](decisions.md). The [validation research](validation.md), [design notes](design.md) and [plan](PLAN.md) cover the rules, interface and delivery stages.

## Static build

Run `npm run build` and preview with `npm run preview`. Only the contents of `dist/` are needed for Cloudflare Pages Direct Upload. Keep `index.html` at the root alongside `assets/` and `filesure.png`. No API credentials or environment variables are required.
