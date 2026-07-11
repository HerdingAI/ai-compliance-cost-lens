import { Estimator } from "@/components/Estimator";
import { Disclaimer } from "@/components/Disclaimer";
import { FIGURES_REVIEWED } from "@/data/figures";

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <p className="kicker">AI Compliance Cost Lens</p>
        <h1>What does AI compliance <em>actually</em> cost?</h1>
        <p className="lede">
          "Up to 7% of global turnover" and "€35 million" are the EU AI Act
          numbers everyone quotes. They don't tell a founder what compliance
          actually costs to <em>avoid</em> the fine. Plug in your size and use
          case, get a range with citations, decide whether AI needs a
          compliance budget line.
        </p>
        <p className="muted small">
          Figures current as of <time dateTime={FIGURES_REVIEWED}>{FIGURES_REVIEWED}</time>.
          See the <a href="/sources">source list</a> for every number.
        </p>
      </header>

      <Disclaimer />

      <Estimator />

      <footer className="site-footer">
        <p className="muted small">
          Built for transparency. Every number on this page traces to a public
          source. If a number can't be traced, it's cut, not approximated — the
          PRD's kill criterion. <a href="/sources">Sources</a> ·{" "}
          <a href="/methodology">Methodology</a> ·{" "}
          <a href="https://github.com/HerdingAI/ai-compliance-cost-lens-applicatio">
            GitHub
          </a>
        </p>
        <p className="muted small">
          MIT licensed. No data leaves your browser. No tracking.
        </p>
      </footer>
    </main>
  );
}
