import { FIGURES_REVIEWED } from "@/data/figures";

/**
 * The PRD's unmissable disclaimer: estimates only, not legal or financial
 * advice, consult qualified counsel. Rendered at the top of the form
 * and again in the footer so it cannot be missed.
 */
export function Disclaimer() {
  return (
    <aside className="disclaimer" role="note" aria-label="Disclaimer">
      <strong>Not legal or financial advice.</strong> Every number on this page is an
      estimate drawn from published third-party research or the EU AI Act
      text itself, with inline citations. <strong>Do not</strong> use this tool as a
      substitute for qualified counsel or a quote from a compliance vendor.
      Figures current as of <time dateTime={FIGURES_REVIEWED}>{FIGURES_REVIEWED}</time>
      {" "}— see the <a href="/sources">source list</a> for retrieved dates and the
      full bibliography.
    </aside>
  );
}
