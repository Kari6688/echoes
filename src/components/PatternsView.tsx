import type { CSSProperties } from "react";
import type { Fragment } from "../lib/types";
import type { Pattern } from "../lib/patterns";
import { fragmentsForPattern } from "../lib/patterns";
import PolaroidStack from "./PolaroidStack";

interface Props {
  fragments: Fragment[];
  patterns: Pattern[];
  onSelectPattern: (p: Pattern) => void;
}

export default function PatternsView({
  fragments,
  patterns,
  onSelectPattern,
}: Props) {
  if (fragments.length < 2) {
    return (
      <section className="view patterns-empty">
        <p className="lede">Not enough to see patterns yet.</p>
        <p className="muted">
          Add a few more pieces — Echoes needs at least a small collection before
          threads start to appear.
        </p>
      </section>
    );
  }

  if (patterns.length === 0) {
    return (
      <section className="view patterns-empty">
        <p className="lede">No clear threads yet.</p>
        <p className="muted">
          Keep adding — patterns emerge slowly, on purpose.
        </p>
      </section>
    );
  }

  return (
    <section className="view patterns-view">
      <p className="patterns-intro">
        Echoes finds what repeats across your collection — not to label you, but
        to help you notice.
      </p>
      <div className="pattern-grid">
        {patterns.map((p) => {
          const preview = fragmentsForPattern(fragments, p).slice(0, 3);
          return (
            <button
              key={p.entry.label}
              className="pattern-folder"
              onClick={() => onSelectPattern(p)}
            >
              <div className="pattern-folder-previews">
                {preview.length > 0 ? (
                  preview.map((f, i) => (
                    <img
                      key={f.id}
                      src={f.dataUrl}
                      alt=""
                      style={{ "--i": i } as CSSProperties}
                    />
                  ))
                ) : (
                  <div className="pattern-folder-placeholder" />
                )}
              </div>
              <span className="pattern-folder-label">{p.shortLabel}</span>
              <span className="pattern-folder-meta">
                {p.count} {p.count === 1 ? "piece" : "pieces"}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

interface DetailProps {
  pattern: Pattern;
  fragments: Fragment[];
  onBack: () => void;
  onRemove: (id: string) => void;
}

export function PatternDetailView({
  pattern,
  fragments,
  onBack,
  onRemove,
}: DetailProps) {
  const items = fragmentsForPattern(fragments, pattern);

  return (
    <section className="view pattern-detail">
      <button className="back-btn" onClick={onBack}>
        ← Back
      </button>

      <PolaroidStack fragments={items.slice(0, 5)} max={5} size="sm" />

      <p className="pattern-detail-insight">{pattern.insight}</p>
      <p className="pattern-detail-meta">
        {items.length} {items.length === 1 ? "piece" : "pieces"} in this thread
      </p>

      <div className="masonry">
        {items.map((f) => (
          <figure key={f.id} className="masonry-item">
            <img src={f.dataUrl} alt="" />
            <button
              className="remove"
              title="Remove"
              onClick={() => onRemove(f.id)}
            >
              ×
            </button>
            <figcaption>
              {new Date(f.takenAt).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
