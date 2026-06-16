import type { Fragment } from "../lib/types";
import type { Pattern } from "../lib/patterns";
import { poolSummary } from "../lib/patterns";
import PolaroidStack from "./PolaroidStack";

interface Props {
  fragments: Fragment[];
  patterns: Pattern[];
  onSelectPattern: (p: Pattern) => void;
  onViewPatterns: () => void;
  onDiscover: () => void;
  onAdd: () => void;
}

export default function PoolView({
  fragments,
  patterns,
  onSelectPattern,
  onViewPatterns,
  onDiscover,
  onAdd,
}: Props) {
  const summary = poolSummary(fragments);
  const preview = patterns.slice(0, 3);

  return (
    <section className="view pool-view">
      <PolaroidStack fragments={fragments} max={10} size="lg" />
      <p className="pool-summary">{summary}</p>

      {fragments.length === 0 ? (
        <div className="pool-empty">
          <p className="muted">
            Drop in screenshots, photos, and clippings. Echoes studies how each
            one <em>feels</em>, then surfaces the patterns you might miss.
          </p>
          <button className="btn-primary" onClick={onAdd}>
            Add your first pieces
          </button>
        </div>
      ) : (
        <>
          {preview.length > 0 && (
            <div className="pool-patterns">
              <div className="section-head">
                <h2 className="section-label">Patterns emerging</h2>
                {patterns.length > 3 && (
                  <button className="text-link" onClick={onViewPatterns}>
                    See all
                  </button>
                )}
              </div>
              <div className="pattern-list">
                {preview.map((p) => (
                  <button
                    key={p.entry.label}
                    className="pattern-row"
                    onClick={() => onSelectPattern(p)}
                  >
                    <span className="pattern-row-count">{p.count}</span>
                    <span className="pattern-row-text">{p.insight}</span>
                    <span className="pattern-row-arrow">→</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {fragments.length >= 2 && (
            <button className="discover-cta" onClick={onDiscover}>
              Find unexpected rhymes
            </button>
          )}
        </>
      )}
    </section>
  );
}
