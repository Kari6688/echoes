import type { CSSProperties } from "react";
import { useMemo, useState } from "react";
import type { Fragment, Reflection } from "../lib/types";
import {
  rankDiscoveries,
  describeTimeGap,
  pairKey,
  type Discovery,
} from "../lib/discovery";

interface Props {
  fragments: Fragment[];
  shown: Set<string>;
  onReflect: (reflection: Reflection) => void;
  onShown: (key: string) => void;
}

export default function DiscoverView({
  fragments,
  shown,
  onReflect,
  onShown,
}: Props) {
  const ranked = useMemo(
    () => rankDiscoveries(fragments, shown),
    [fragments, shown]
  );
  const [index, setIndex] = useState(0);
  const [note, setNote] = useState("");
  const [reacted, setReacted] = useState<"moment" | "miss" | null>(null);

  if (fragments.length < 2) {
    return (
      <section className="view discover-empty">
        <p className="lede">Nothing to connect yet.</p>
        <p className="muted">
          Add a handful of images first. Echoes finds connections{" "}
          <em>across</em> a collection — it needs at least a few before anything
          can rhyme.
        </p>
      </section>
    );
  }

  const current: Discovery | undefined = ranked[index];

  if (!current) {
    return (
      <section className="view discover-empty">
        <p className="lede">You've seen every connection for now.</p>
        <p className="muted">
          Add more images and new rhymes will surface. Discovery is slow on
          purpose.
        </p>
      </section>
    );
  }

  const key = pairKey(current.a.id, current.b.id);

  function next() {
    onShown(key);
    if (note.trim() || reacted) {
      onReflect({
        pairKey: key,
        text: note.trim() || undefined,
        reaction: reacted || undefined,
        at: Date.now(),
      });
    }
    setNote("");
    setReacted(null);
    setIndex((i) => i + 1);
  }

  return (
    <section className="view discover">
      <p className="discover-intro">
        Two pieces from different moments — connected by feel, not subject.
      </p>

      <div className="discover-pair">
        <figure className="polaroid polaroid--discover" style={{ "--rot": "-4deg" } as CSSProperties}>
          <img src={current.a.dataUrl} alt="" />
        </figure>
        <figure className="polaroid polaroid--discover" style={{ "--rot": "5deg" } as CSSProperties}>
          <img src={current.b.dataUrl} alt="" />
        </figure>
      </div>

      <p className="link-line">{current.link}</p>
      <p className="time-gap">
        {describeTimeGap(current.daysApart)}
        <span className="dot">·</span>
        {(current.similarity * 100).toFixed(0)}% alike in feel
      </p>

      <div className="prompt">
        <p className="prompt-q">What do you notice?</p>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Only if something comes to mind. Echoes won't tell you what it means."
          rows={3}
        />
      </div>

      <div className="reactions">
        <button
          className={reacted === "moment" ? "react is-on" : "react"}
          onClick={() => setReacted(reacted === "moment" ? null : "moment")}
        >
          This gave me a moment
        </button>
        <button
          className={reacted === "miss" ? "react is-on" : "react"}
          onClick={() => setReacted(reacted === "miss" ? null : "miss")}
        >
          Didn't land
        </button>
      </div>

      <button className="next" onClick={next}>
        Show me another →
      </button>
    </section>
  );
}
