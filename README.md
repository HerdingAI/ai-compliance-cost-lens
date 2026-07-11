# AI Compliance Cost Lens

> An interactive calculator estimating what AI regulation actually costs a fintech or insurtech, by size and use case. **EU AI Act + Colorado SB 26-189.** Open source, cited, client-side only.

[![license: MIT](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)
[![last full review](https://img.shields.io/badge/last%20full%20review-2026--07--10-success)](./CHANGELOG.md)
[![sources](https://img.shields.io/badge/sources-10%20cited-lightgrey)](./app/sources/page.tsx)

## What this is

- **A calculator**, not an article. The headline EU AI Act numbers (7% of global turnover, €35M) are widely quoted but don't tell a founder what compliance costs to *avoid* the fine. This tool makes real, cited figures interactive: plug in company size and use case, get a plain-language range with inline citations.
- **A queryable artifact**, not content. Existing cost estimates from CEPS, Holistic AI, and others are static blog posts with numbers embedded in prose. This is the queryable version, publicly and transparently sourced.
- **An aggregation-and-calculation tool**, not a methodology. Every number traces to a public source. There is no proprietary logic.

It is **not** legal or financial advice. It is **not** built from or informed by any employer's internal cost data.

## Quick start

```bash
# Requires Node 18.17+. No network access needed at runtime —
# the calculator is entirely client-side.
npm install
npm run dev          # http://localhost:3000
npm run build        # production build
npm run typecheck    # tsc --noEmit
npm run lint
```

To deploy on Vercel:

```bash
npm i -g vercel
vercel               # first deploy; follow the prompts
vercel --prod        # promote to production
```

## The actual gap

Most articles that quote EU AI Act penalty numbers don't address the
founder's actual question, which is **"how much should I budget for
compliance to avoid the fine?"** Published cost studies exist but are
scattered across consultancy blog posts and PDFs, all in narrative form.
This tool turns the underlying figures into something you can run
against your own situation, with the citations one click away.

## What you can ask it

| Question | Where to look on the page |
|---|---|
| "How much does compliance cost for a 40-person credit-scoring startup?" | **Estimated compliance cost** card |
| "What would the maximum Tier 2 fine be for a €40M-turnover SME?" | **Penalty exposure** card, large-vs-SME binding rows |
| "Does the SME / large-undertaking rule actually change the answer for me?" | **Size assessment** badge + callout under the penalty card |
| "What's the deal with Colorado's SB 26-189?" | **Colorado — different enforcement model** card |
| "Is 17% overhead on AI spend a real planning number?" | **Sanity check** card (CEPS macro estimate) |

Three pre-built scenarios at the bottom of the page cover the most common
cases: a Series-A credit-scoring startup, a growth-stage insurtech with
EU + Colorado exposure, and a large incumbent bank.

## Why ranges, not point estimates

The cost side of the ledger genuinely is a range — different use-case
shapes cost different amounts, and the underlying studies report ranges.
Picking a midpoint and presenting it as if it were a quote would mislead
founders, so we don't. Every number on the page is the underlying range
with a citation chip.

## Sources

Every figure in the calculator traces to one of ten public sources,
linked inline as chips and listed in full on the
[**Sources page**](./app/sources/page.tsx). Full bibliography is in
`data/figures.ts`.

If a number cannot be traced to a real citable source, it gets cut,
not approximated — the PRD's kill criterion. A smaller calculator with
airtight sourcing beats a broader one with soft numbers, especially
since this tool's entire value proposition is trustworthy sourcing.

## Design decisions

Long-form rationale is on the [**Methodology page**](./app/methodology/page.tsx).
The headline ones:

1. **SME / large-undertaking penalty rule.** Article 99(6) of the EU AI
   Act is the genuinely non-obvious detail: for SMEs including startups,
   the fine is the **lower** of the fixed cap and the percentage of
   turnover. For large undertakings, the fine is the **higher** of the
   two. This is the opposite rule and changes the answer materially.
2. **Why Colorado is qualitatively, not quantitatively, represented.**
   SB 26-189 enforces via the state's Consumer Protection Act as a
   deceptive-trade-practice claim. There is no published AI-specific
   fine schedule, so we show the enforcement model, the cure window, and
   the primary statute instead of inventing a euro figure.
3. **Why this calculator runs entirely client-side.** The calculation
   logic is a handful of lookups against the penalty-tier and cost-range
   tables. It runs entirely in the browser — no backend, no serverless
   function, no API route. No data leaves the browser. Updating a
   figure later is a one-line edit in `data/figures.ts`.

## Project layout

```
.
├── app/
│   ├── layout.tsx         # root layout
│   ├── page.tsx           # the calculator
│   ├── globals.css        # design system (no Tailwind, no shadcn)
│   ├── methodology/       # /methodology — design decisions
│   └── sources/           # /sources — full bibliography
├── components/
│   ├── Estimator.tsx      # the form + outputs (client component)
│   ├── Disclaimer.tsx     # unmissable "not legal advice" banner
│   └── SourceLink.tsx     # inline citation chip
├── data/
│   └── figures.ts         # THE single source of truth for every number
├── lib/
│   └── calculator.ts      # pure calc logic (no DOM, no fetch)
├── types/                 # reserved
├── public/                # static assets (empty for v1)
├── next.config.mjs
├── package.json
├── tsconfig.json
├── DECISIONS.md
├── LICENSE
└── README.md
```

## License

MIT — see [`LICENSE`](./LICENSE). Built for transparency. No data leaves
your browser. No tracking.
