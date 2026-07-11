# DECISIONS — AI Compliance Cost Lens

This is the running decision log for the project. The PRD is the spec;
this file is the rationale trail for choices that weren't forced by the
spec.

## D-001 — Next.js / Vercel, not Streamlit

The PRD revised this. Switching from Streamlit to Next.js is a genuine
simplification for this project specifically: the calculation logic is a
handful of lookups against the penalty-tier and cost-range tables and
runs entirely client-side. No backend, no serverless function, no API
route — which also means no Vercel Hobby function-duration limits to
think about, unlike the RAG layer in AI Reg Atlas.

## D-002 — Plain CSS, not shadcn/ui

The PRD suggested shadcn/ui as a fast starting point. We deliberately
shipped without it for v1: the visual surface is small (one form, a
handful of cards, an inline citation chip) and adding shadcn's component
graph, Radix dependencies, and Tailwind config would have been more
weight than the UI needed. The design system is ~250 lines of plain CSS
in `app/globals.css`. If a future iteration needs a date picker, a
slider, or a combobox, that's the right moment to introduce shadcn.

## D-003 — All source data in a single typed TS config

`data/figures.ts` is the only place a number lives. Components import
from it; the calculator library imports from it. Updating a figure is
a one-line edit in that file. This is a deliberately narrow blast
radius: there is no JSON to keep in sync with a TS type, no API call
to fetch the latest copy, no CMS to operate. The cost of this
simplicity is that a PR to update a figure still requires a code
review — which is fine, because every figure should be reviewed
against its citation.

## D-004 — Ranges, never point estimates

The cost side of the ledger genuinely is a range. The underlying
studies (CEPS, Holistic AI, SQ Magazine, Ovidiu Sciu) all report
ranges. Picking a midpoint and presenting it as if it were a quote
would mislead founders. Every output is shown as a low–high band
with the citations in the same row.

On the penalty side, the headline "€35M / 7% of turnover" is a cap,
not an actual fine, and Article 99(6) introduces a real bifurcation
(SME = LOWER, large = HIGHER). The calculator therefore shows the
*resolved* number for the user's size, plus both binding candidates
side-by-side so a reader can see the rule's effect, not just its
output.

## D-005 — Colorado represented qualitatively, not quantitatively

The PRD was explicit about this. SB 26-189 enforces via the Colorado
Consumer Protection Act as a deceptive-trade-practice claim, with a
60-day cure window. There is no published AI-specific fine schedule,
and the PRD's kill criterion is to cut numbers that can't be traced,
not approximate them. The Colorado card therefore shows the
enforcement model, the primary statute, the cure window, and the
prosecutor — and explicitly does *not* invent a euro figure.

## D-006 — The SME / large-undertaking toggle is implicit, not explicit

The PRD asked for an "explicit toggle" for the SME/large-undertaking
penalty-tier distinction. We implement this as an implicit toggle:
the calculator reads headcount and turnover from the inputs, calls
`assessSize()` to classify the undertaking per the EU SME definition,
and applies the right selection rule (MIN vs MAX). The classification
is shown as a badge ("Micro-enterprise" / "SME" / "Large undertaking")
with a rationale line. An explicit override toggle would let the
user lie to themselves in a way the calculation would then believe,
which is the wrong default for a transparency tool.

## D-007 — Client-side only, by design

No backend, no serverless function, no API route. No data leaves the
browser. This is the right answer for a calculator: the inputs are
non-sensitive, the calculation is deterministic, and the only state
the page holds is in component-local `useState`. This also means
the project deploys as static assets, with no Vercel function
duration to think about, and the whole thing can be re-rendered
from the data file in one pass.
