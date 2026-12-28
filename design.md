# CIN checker design

The wireframes below record the original proposal. The implemented version uses the sample card on wide screens, five mixed examples, direct line selection and 25 entries per page. See [decision 010](decisions.md) for the responsive breakpoints.

28 December 2026 · Option A approved · [Decision 007](decisions.md)

## FileSure references

The [homepage](https://www.filesure.in/) pairs a prominent search action with examples. [Compliance Check](https://www.filesure.in/tools/compliance-check) introduces a free tool, explains the task briefly and opens results below the search. The [XBRL Viewer](https://www.filesure.in/xbrl-viewer) offers a real example and mobile-specific guidance. Reuse those patterns for a mixed list of identifiers.

### Visual direction from the supplied desktop screenshots

Use Compliance Check as the primary reference. Keep its white background, generous margins and left-aligned heading. Borrow the homepage’s outlined example controls. Reserve its large gradient and plus pattern for the homepage.

- **Header** — White bar, thin grey divider, purple FileSure wordmark and pale lilac highlight on Free Tools.
- **Heading** — Small warm orange free-tool badge, bold dark navy sans-serif headline with the last word in purple, then brief muted supporting copy.
- **Input** — Use a rounded outline with a purple focus ring and soft lilac halo. Place a solid purple button with white text at the lower right.
- **Status labels** — Use the reference’s lightly tinted green, red and amber pills with text and icons. Keep the error explanation beside the affected entry.
- **Starting palette** — Estimated navy `#19283A`, purple `#AB5EB8`, divider `#E2E6ED` and white `#FFFFFF`. Check contrast, especially on purple buttons. The screenshots do not establish exact CSS colours, font family or browser zoom.

The wireframe below shows the main input. On wide screens, an optional “Example result” card can sit beside it like the preview on Compliance Check. Show the sample CIN with Maharashtra, 1973, listed and public limited. Keep the sample clearly labelled and outside all counts. On mobile, use Try examples alone. Actual results always start below the form at full width.

## Layout options

| Option | Advantage | Tradeoff |
| --- | --- | --- |
| A. Paste above results (approved) | Matches Compliance Check and leaves the full width for comparison | A tall input can push results below the fold |
| B. Input beside results on wide screens | Frequent edits stay in view | Less room for eight columns and detailed errors. Must stack on smaller screens |
| C. Replace the input with results after checking | Most room for large batches | Users need an extra step to edit the list |

## A · First visit

Keep the page heading and input close together. Use a compact FileSure header with working links to the main site and free tools. Avoid unrelated sign-in prompts. Label the project as an independent internship submission in the footer.

```text
FileSure                                          Free tools

Free tool · No sign-in required
Check CINs and LLPINs for free
Check the format and see what each number tells you.

One CIN or LLPIN per line                       Try examples
┌───────────────────────────────────────────────────────────┐
│ L17110MH1973PLC019786                                     │
│ AAA-1234                                                  │
│                                                           │
└───────────────────────────────────────────────────────────┘
0 entries                                   [Check numbers]

Your list stays in this browser. This checks format only.
It cannot confirm registration with the MCA.
```

The two identifiers are placeholder text. Disable Check numbers for blank input. Try examples fills an empty box with a company, an LLP, an invalid line and a review case. Hide it once the user types so it cannot overwrite their work. Show Clear only when there is content.

## A · After checking

Keep the input editable with bounded height. Bring the results heading into view and announce the counts. Editing the list removes stale results. Keep the input and original line numbers available for corrections.

```text
Results
[All 4]    [Valid 2]    [Invalid 1]    [Needs review 1]

Line  Number                 Status        Entity   Listing   State        Year  Type
1     L17110MH1973PLC019786  Valid         Company  Listed    Maharashtra  1973  Public limited
2     AAA-1234               Valid         LLP      N/A       Not encoded  Not encoded  N/A
3     AAA1234                Invalid       —        —         —            —     —
      Insert a hyphen after the third letter. Example AAA-1234.
4     U17110ZZ2020PTC000001  Needs review  Company  Unlisted  Unknown (ZZ) 2020  Private limited
      State code ZZ is unrecognised. Check characters 7–8.
```

Leave the entity unknown for malformed input when classification is uncertain. Keep reasons visible under the affected row, including when filtered. Use one filter at a time and preserve the original order.

### Mobile card example

```text
Line 4                         Needs review
U17110ZZ2020PTC000001
State code ZZ is unrecognised.
Check characters 7–8.

Entity       Company
Listing      Unlisted
State        Unknown (ZZ)
Year         2020
Type         Private limited
```

Switch to cards when the table stops fitting. Let filters wrap and keep the primary action full-width on narrow screens. At 320 px, ensure long malformed strings wrap within the card and never widen the page.

## Visual and interaction checks

- Start with a readable 16 px input, 14–16 px results and 16 px mobile gutters. Use fixed-width characters for identifiers so O and 0 are easy to distinguish.
- Pair green, red and amber accents with visible status text and distinct icons. Use a dark foreground on pale fills. Check keyboard focus, contrast and zoom.
- For long batches, show progress, paginate results and preserve numbering across pages. Limit previews of very long malformed lines and offer an accessible way to inspect the full value.
- Check empty, all-invalid, mixed, duplicate and 10,000-line input. Confirm that edits invalidate old counts and that a filtered error still points to its original line.
