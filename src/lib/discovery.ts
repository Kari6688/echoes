import type { Fragment } from "./types";
import { VOCAB, VOCAB_ENTRIES, phraseFor } from "./vocabulary";

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export interface Discovery {
  a: Fragment;
  b: Fragment;
  similarity: number; // 0..1, how alike they feel
  daysApart: number; // distance in time
  score: number; // overall "surprise" ranking
  link: string; // human description of the shared quality
}

export function pairKey(aId: string, bId: string): string {
  return [aId, bId].sort().join("::");
}

function vectorFor(f: Fragment): number[] {
  return VOCAB.map((label) => f.scores[label] ?? 0);
}

function cosine(a: number[], b: number[]): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

/**
 * The heart of the product. A "discovery" is a pair that feels alike but comes
 * from far apart in time — a photo from one chapter of life quietly rhyming with
 * another. Similarity alone is boring (near-duplicates); distance alone is random.
 * The surprise lives in the product of the two.
 *
 * Tuning knobs:
 *  - SIMILARITY_SHARPEN raises the bar on "feels alike" (higher = stricter).
 *  - DISTANCE_FLOOR keeps very-close-in-time pairs eligible but weak.
 *  - YEAR_SCALE controls how quickly time-distance saturates (~1 year here).
 */
const SIMILARITY_SHARPEN = 4;
const DISTANCE_FLOOR = 0.25;
const YEAR_SCALE = 365;

export function rankDiscoveries(
  fragments: Fragment[],
  shown: Set<string>
): Discovery[] {
  const out: Discovery[] = [];
  for (let i = 0; i < fragments.length; i++) {
    for (let j = i + 1; j < fragments.length; j++) {
      const a = fragments[i];
      const b = fragments[j];
      const sim = cosine(vectorFor(a), vectorFor(b));
      const daysApart = Math.abs(a.takenAt - b.takenAt) / MS_PER_DAY;
      const distance = Math.min(1, daysApart / YEAR_SCALE);
      const score =
        Math.pow(sim, SIMILARITY_SHARPEN) *
        (DISTANCE_FLOOR + (1 - DISTANCE_FLOOR) * distance);
      out.push({ a, b, similarity: sim, daysApart, score, link: describeLink(a, b) });
    }
  }
  return out
    .filter((d) => !shown.has(pairKey(d.a.id, d.b.id)))
    .sort((x, y) => y.score - x.score);
}

/**
 * Name the *link*, never the verdict. We surface the qualities both images
 * share most strongly and leave the meaning entirely to the person.
 */
function describeLink(a: Fragment, b: Fragment): string {
  const shared = VOCAB_ENTRIES.map((entry) => ({
    label: entry.label,
    weight: Math.min(a.scores[entry.label] ?? 0, b.scores[entry.label] ?? 0),
  }))
    .sort((x, y) => y.weight - x.weight)
    .slice(0, 3)
    .filter((s) => s.weight > 0.01)
    .map((s) => phraseFor(s.label));

  if (shared.length === 0) return "A quiet resemblance you might feel before you can name it.";
  return `Both hold ${joinNaturally(shared)}.`;
}

function joinNaturally(items: string[]): string {
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

export function describeTimeGap(daysApart: number): string {
  if (daysApart < 1) return "from the same day";
  if (daysApart < 30) return `about ${Math.round(daysApart)} days apart`;
  if (daysApart < 365) return `about ${Math.round(daysApart / 30)} months apart`;
  const years = daysApart / 365;
  return years < 1.5 ? "about a year apart" : `about ${Math.round(years)} years apart`;
}
