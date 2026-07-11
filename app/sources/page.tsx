import { Disclaimer } from "@/components/Disclaimer";
import { FIGURES_REVIEWED, SOURCES } from "@/data/figures";

export const metadata = {
  title: "Sources — AI Compliance Cost Lens",
  description:
    "Every figure in the AI Compliance Cost Lens, traced to a specific public source. Last full review 2026-07-10.",
};

export default function SourcesPage() {
  const ordered = Object.values(SOURCES).sort((a, b) => a.id.localeCompare(b.id));
  return (
    <main>
      <header className="site-header">
        <p className="kicker">AI Compliance Cost Lens</p>
        <h1>Sources</h1>
        <p className="lede">
          Every number on the calculator is traceable to a public source. If a
          number can't be traced, it gets cut — the PRD's kill criterion.
        </p>
        <p className="muted small">
          All retrieved on <time dateTime={FIGURES_REVIEWED}>{FIGURES_REVIEWED}</time>{" "}
          unless otherwise noted. Click through to the original publication.
        </p>
      </header>

      <Disclaimer />

      <section className="card">
        <h2>Primary regulatory text</h2>
        <ul>
          {ordered
            .filter((s) => s.id === "art99-eu-aia")
            .map((s) => (
              <li key={s.id}>
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.title}
                </a>{" "}
                — <span className="muted">{s.publisher}</span>. Retrieved {s.retrieved}.{" "}
                {s.notes && <span className="muted small"> {s.notes}</span>}
              </li>
            ))}
        </ul>
      </section>

      <section className="card">
        <h2>EU AI Act penalty references (Article 99)</h2>
        <ul>
          {ordered
            .filter((s) =>
              ["agentliability-art99", "aiexponent-art99"].includes(s.id),
            )
            .map((s) => (
              <li key={s.id}>
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.title}
                </a>{" "}
                — <span className="muted">{s.publisher}</span>. Retrieved {s.retrieved}.{" "}
                {s.notes && <span className="muted small"> {s.notes}</span>}
              </li>
            ))}
        </ul>
      </section>

      <section className="card">
        <h2>EU AI Act compliance cost studies</h2>
        <ul>
          {ordered
            .filter((s) =>
              ["sqmagazine-2026", "holistic-sme", "ceps-cost", "ovidiusciu-sme", "patech-aug2026"].includes(
                s.id,
              ),
            )
            .map((s) => (
              <li key={s.id}>
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.title}
                </a>{" "}
                — <span className="muted">{s.publisher}</span>. Retrieved {s.retrieved}.{" "}
                {s.notes && <span className="muted small"> {s.notes}</span>}
              </li>
            ))}
        </ul>
      </section>

      <section className="card">
        <h2>Colorado — SB 26-189</h2>
        <ul>
          {ordered
            .filter((s) => ["co-sb26-189-cfm", "co-sb189-hk"].includes(s.id))
            .map((s) => (
              <li key={s.id}>
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.title}
                </a>{" "}
                — <span className="muted">{s.publisher}</span>. Retrieved {s.retrieved}.{" "}
                {s.notes && <span className="muted small"> {s.notes}</span>}
              </li>
            ))}
        </ul>
      </section>

      <footer className="site-footer">
        <p className="muted small">
          <a href="/">← Back to the calculator</a>
        </p>
      </footer>
    </main>
  );
}
