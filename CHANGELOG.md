# Changelog

## 2026-07-10 — UI/UX and hardening pass

- Corrected the footer GitHub link to point to the actual repository
  (`HerdingAI/ai-compliance-cost-lens`) and added a `repository` field to
  `package.json`.
- Fixed the `npm test` script so the smoke-test suite runs in restricted
  environments that block `tsx`'s default IPC pipe (`node --require tsx/cjs`).
- Hardened numeric inputs: turnover and headcount are now clamped to
  non-negative values, and headcount is parsed as an integer.
- Visual refresh: refined color palette with better contrast, colored top
  borders for each output card, larger metric values, improved form focus
  states, hover transitions, and a responsive two-column results grid.
- Added a "Reset to defaults" button and an `aria-live` results region for
  better accessibility.
- Fixed small copy typos in the disclaimer and methodology pages.

## 0.1.0 — 2026-07-10

First public build. Implements the PRD scope end-to-end:

- Single-page calculator: form at the top, five output cards in a responsive
  grid (size assessment, compliance cost, penalty exposure, macro sanity
  check, Colorado enforcement model), plus three canned scenarios.
- Three pre-canned scenarios for the most common ask: Series-A startup,
  growth-stage insurtech, large incumbent bank.
- All source data in a single typed TS config (`data/figures.ts`) — one
  file, one place to update a figure.
- Citation chips on every output. Hover for publisher, click for the
  primary source.
- `/sources` and `/methodology` pages with the full bibliography and the
  rationale for the design decisions.
- Unmissable disclaimer banner at the top of every page.
- MIT licensed. No tracking, no data leaves the browser.

Figures current as of 2026-07-10. Next scheduled review: 2026-10-10,
or sooner if the EU Digital Omnibus deferral proposal is enacted.
