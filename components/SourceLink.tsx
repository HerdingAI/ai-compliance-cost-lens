import { Source, SourceId, SOURCES } from "@/data/figures";

/**
 * A small inline citation chip. The PRD's data-quality rule: every output
 * number links to a specific, primary-or-secondary-citable source.
 */
export function SourceLink({
  id,
  label,
}: {
  id: SourceId;
  label?: string;
}) {
  const src: Source = SOURCES[id];
  return (
    <a
      href={src.url}
      target="_blank"
      rel="noopener noreferrer"
      title={`${src.publisher} — ${src.title}`}
      className="source-chip"
    >
      {label ?? `${src.publisher} ↗`}
    </a>
  );
}

export function SourceLinks({ ids }: { ids: SourceId[] }) {
  return (
    <span className="source-chips">
      {ids.map((id) => (
        <SourceLink key={id} id={id} />
      ))}
    </span>
  );
}
