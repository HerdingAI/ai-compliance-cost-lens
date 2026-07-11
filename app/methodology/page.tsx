export const metadata = {
  title: "Methodology — AI Compliance Cost Lens",
  description:
    "How the AI Compliance Cost Lens builds its estimates, why ranges instead of point estimates, and what we deliberately do not cover.",
};

export default function MethodologyPage() {
  return (
    <main>
      <header className="site-header">
        <p className="kicker">AI Compliance Cost Lens</p>
        <h1>Methodology</h1>
        <p className="lede">
          This page describes what the tool does, what it deliberately doesn't
          do, and the design decisions behind those choices.
        </p>
      </header>

      <section className="card">
        <h2>What this tool is</h2>
        <p>
          An aggregation-and-calculation tool. It takes real, cited published
          figures and makes them interactive. You tell it company size and
          use case, it returns a plain-language estimate of both compliance
          cost and exposure, with every number linked to a public source.
        </p>
      </section>

      <section className="card">
        <h2>What this tool is not</h2>
        <ul>
          <li>Not legal or compliance advice.</li>
          <li>Not built from any employer's internal cost data.</li>
          <li>
            Not a precise quote — every output is a range with a citation, never
            a single confident number.
          </li>
          <li>
            Not a coverage map. We cover the EU and Colorado only — both have
            citable, current figures. We do not invent numbers for
            jurisdictions without a real source.
          </li>
        </ul>
      </section>

      <section className="card">
        <h2>Key design decisions</h2>
        <h3>SME / large-undertaking distinction</h3>
        <p>
          Article 99(6) is the genuinely non-obvious detail: for SMEs including
          startups, the fine is the <strong>lower</strong> of the fixed cap and
          the percentage of turnover. For large undertakings, the fine is the
          <strong> higher</strong> of the two. This is the opposite rule and it
          changes the answer materially, so the calculator shows both binding
          candidates side-by-side.
        </p>

        <h3>Ranges with citations, not point estimates</h3>
        <p>
          The cost side of the ledger genuinely is a range — different use-case
          shapes cost different amounts, and the underlying studies (CEPS,
          Holistic AI, SQ Magazine, Ovidiu Sciu) report ranges. Picking a
          midpoint and presenting it as if it were a quote would mislead
          founders, so we don't. Every number on the page is the underlying
          range with a citation chip.
        </p>

        <h3>Why Colorado is qualitatively, not quantitatively, represented</h3>
        <p>
          Colorado's SB 26-189 enforces via the state's Consumer Protection Act
          as a deceptive-trade-practice claim, prosecuted by the AG. There is
          no published AI-specific fine schedule. Forcing it into the same
          euro-figure format as the EU numbers would be inventing a number that
          doesn't exist, which violates the tool's sourcing rule. The Colorado
          card shows the enforcement model, the cure window, and the primary
          statute instead.
        </p>

        <h3>Why the calculator runs client-side</h3>
        <p>
          The calculation logic is a handful of lookups against the
          penalty-tier and cost-range tables. It runs entirely in the browser
          — no backend, no serverless function, no API route. This means no
          data leaves the browser, no Vercel function-duration limits to think
          about, and the full source data can be a small typed TS config file
          where updating a figure is a one-line edit.
        </p>
      </section>

      <footer className="site-footer">
        <p className="muted small">
          <a href="/">← Back to the calculator</a> ·{" "}
          <a href="/sources">Sources</a>
        </p>
      </footer>
    </main>
  );
}
