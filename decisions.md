# Decision log

Use this log to trace choices, alternatives and consequences. Add a dated entry when a decision changes and link it to the earlier entry. Keep [architecture.md](architecture.md) aligned with the approved design and implementation.

## 2026-12-27 · 001 · Maintain reviewer documentation

**Agreed.** Keep decisions and their rationale here. Keep the system overview, data flow and limitations in a separate architecture guide so reviewers can understand the design without reading the full history. [PLAN.md](PLAN.md) covers the work sequence.

## 2026-12-27 · 002 · How should we check identifiers?

**Agreed.** Decode formats in the browser. The brief asks what each number means. A format check can answer that without transmitting pasted lists or incurring usage fees. It cannot prove registration or recover an LLP’s state or incorporation year.

| Option | Benefit | Limitation |
| --- | --- | --- |
| Local decoding | No per-row charges or credentials | Only reports information encoded in the number |
| FileSure live API | Can retrieve registry details for supported records | Requires a protected key, spending controls and paid reads |
| Government open data | Can cross-check companies against a dated dataset | Requires updates and coverage checks. Live LLP lookup remains unverified |

### Evidence checked on 27 December 2026

- [FileSure pricing](https://api.filesure.in/pricing.html) lists ₹5 per successful company master-data read. The provider adds 18% GST at wallet recharge. At standard rates, 100 successful reads cost ₹500 before tax, equivalent to ₹590 including tax. Free test keys cover a fixed sample list. The free freshness endpoint does not provide the full master record.
- [MCA’s portal guide, page 9](https://www.mca.gov.in/Ministry/pdf/Compendium.pdf#page=9) describes free manual access to company and LLP master data. It does not establish free automated batch access.
- [India’s open data catalogue](https://data.gov.in/catalog/company-master-data) lists an open company dataset with API access. Verify freshness, limits and LLP coverage before relying on it.

## 2026-12-27 · 003 · React, TypeScript and Vite

**Agreed.** React lets both result views share state. TypeScript defines the result shape, and Vite builds the static site. Using TypeScript and Vite alone would reduce dependencies but require manual UI updates.

## 2026-12-27 · 004 · Desktop table and mobile cards

**Agreed.** A table supports comparison across rows. Cards keep each identifier’s fields and errors readable on narrow screens. A single scrollable table would take less testing but could hide errors offscreen.

## 2026-12-27 · 005 · Cloudflare Pages Direct Upload

**Agreed.** Upload the Vite build directly to Cloudflare Pages. This avoids configuring a repository deployment workflow. Compared with GitHub Pages using automated builds, each release requires a manual upload. Publishing still requires separate approval.

## 2026-12-28 · 006 · Unrecognised codes

**Agreed — option 3.** Use Valid, Invalid and Needs review. An unknown but well-formed state or company-type code warrants review. A definite error always takes precedence. This third status adds a result category but avoids both rejecting genuine unfamiliar codes and overstating confidence with a green warning. See the [code tables and examples](validation.md#state-and-territory-codes).

## 2026-12-28 · 007 · Placement of batch results

**Agreed — option A.** Keep the input editable above full-width results on the same page. A split view keeps editing controls visible but narrows the table. A separate results view gives more space to rows but adds a step for corrections. See [design options and wireframes](design.md).

## 2026-12-28 · 008 · Phase 1 project structure

**Setup choice.** Use npm with `package-lock.json` for reproducible installs. Run strict TypeScript checks before Vite builds. Reserve a separate validation folder so parsing can be tested without rendering React. Keeping parsing inside components would start with fewer files but tie rule changes to the interface.

## 2026-12-28 · 009 · Vitest and validation checks

**Agreed.** Vitest integrates with the existing Vite setup and can read the documented examples as test data. Node’s built-in runner would save a development dependency but require separate handling for these imports. The Markdown tables are used only in tests. Updating their structure may require adjusting the fixture reader.

**Implementation choices.** Check years against India’s calendar year. Treat years before 1850 as a review heuristic. Yield after each 500 source lines to allow cancellation. Revisit that interval during browser testing.

## 2026-12-28 · 010 · Interface styling

**Agreed.** CSS Modules scope component rules and shared CSS variables define colours, spacing and typography. Plain global CSS would require more naming discipline. Tailwind would add a build dependency. The FileSure screenshots guide the design. The system font and estimated colours are approximations.

**Implementation choices.** Use one results table with a card layout at 1050 px and below. This keeps filtering, line selection and error messages consistent. Render 25 entries per page. Show the sample card above 850 px. Keep Try examples available on phones. Paste events with at least 10,000 characters use a single range replacement to avoid costly character insertion. Browser-native undo may differ for large pastes.

## 2026-12-28 · 011 · Empty input and examples

**Agreed after local review.** Keep Check numbers disabled when there are no entries. An earlier trial submitted the placeholders on an empty click. That made the demo quicker but blurred the distinction between examples and user data. Try examples is the explicit way to load samples.

## 2026-12-28 · 012 · Repeatable browser checks

**QA choice.** Use Playwright Core and axe-core as development dependencies. Testing the production build catches issues outside the decoder tests. Using an installed browser saves a separate download but requires Chrome or Edge. Manual checks remain necessary for assistive technology and physical devices.

## 2026-12-28 · 013 · Production release

**Deployed.** Published the four files in `dist/` through Cloudflare Pages Direct Upload to [cin-llpin-checker](https://cin-llpin-checker.pages.dev/). The first CLI attempt began a Workers migration. We stopped it, restored the tested package files and explicitly selected Pages. [Deployment 84a7c749](https://84a7c749.cin-llpin-checker.pages.dev/) passed production checks through the stable project URL. Future changes require a new build and upload.
