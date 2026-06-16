import type { Fragment } from "./types";
import { VOCAB_ENTRIES, type VocabEntry } from "./vocabulary";

const MATCH_THRESHOLD = 0.32;

export interface Pattern {
  entry: VocabEntry;
  count: number;
  strength: number;
  insight: string;
  shortLabel: string;
  fragmentIds: string[];
}

export function detectPatterns(fragments: Fragment[]): Pattern[] {
  if (fragments.length < 2) return [];

  const patterns: Pattern[] = [];

  for (const entry of VOCAB_ENTRIES) {
    const matching = fragments.filter(
      (f) => (f.scores[entry.label] ?? 0) >= MATCH_THRESHOLD
    );
    if (matching.length < 2) continue;

    const strength =
      matching.reduce((s, f) => s + (f.scores[entry.label] ?? 0), 0) /
      matching.length;

    patterns.push({
      entry,
      count: matching.length,
      strength,
      insight: makeInsight(entry, matching.length, fragments.length),
      shortLabel: shortLabelFor(entry),
      fragmentIds: matching.map((f) => f.id),
    });
  }

  return patterns.sort((a, b) => b.count * b.strength - a.count * a.strength);
}

function shortLabelFor(entry: VocabEntry): string {
  const map: Record<string, string> = {
    "soft diffused light": "Soft light",
    "warm golden hour light": "Golden hour",
    "cool blue light": "Cool light",
    "dim low light": "Low light",
    "harsh bright sunlight": "Bright sun",
    "dramatic deep shadows": "Deep shadows",
    "warm muted tones": "Warm tones",
    "cool desaturated tones": "Cool tones",
    "vivid saturated colors": "Vivid color",
    "earthy natural tones": "Earthy tones",
    "pale pastel palette": "Pastels",
    "near monochrome": "Monochrome",
    "calm and serene": "Calm & serene",
    "lonely and still": "Stillness",
    "nostalgic and faded": "Nostalgia",
    "energetic and busy": "Energy",
    "intimate and close": "Intimacy",
    "vast and open": "Open space",
    "minimal empty space": "Minimalism",
    "dense and cluttered": "Dense layers",
    "strong symmetry": "Symmetry",
    "repeating patterns": "Patterns",
    "a single centered subject": "Centered subjects",
    "strong leading lines": "Leading lines",
    "natural organic forms": "Organic forms",
    "man made architecture": "Architecture",
    "weathered and aged surfaces": "Weathered surfaces",
    "clean modern surfaces": "Modern surfaces",
    "reflective glass or water": "Reflections",
    "soft textiles or skin": "Soft textures",
    "bold graphic typography": "Bold typography",
    "minimal clean typography": "Minimal type",
    "cozy cafe interior": "Café interiors",
    "curved organic shapes": "Curved forms",
    "brutalist concrete forms": "Brutalism",
  };
  return map[entry.label] ?? entry.phrase;
}

function makeInsight(
  entry: VocabEntry,
  count: number,
  total: number
): string {
  const p = entry.phrase;
  const ratio = count / total;

  if (entry.label.includes("typography")) {
    return `You save a lot of ${p}.`;
  }
  if (entry.label.includes("cafe")) {
    return `Most of your inspiration comes from ${p}.`;
  }
  if (entry.group === "color" && ratio >= 0.4) {
    return `You're consistently drawn to ${p}.`;
  }
  if (entry.group === "material" && entry.label.includes("curved")) {
    return `You're consistently drawn to ${p}.`;
  }
  if (entry.group === "mood") {
    return `A recurring feeling — ${p}.`;
  }
  if (entry.group === "light") {
    return `Much of your inspiration holds ${p}.`;
  }
  if (entry.group === "composition") {
    return `You lean toward images with ${p}.`;
  }
  return `You're drawn to ${p}.`;
}

export function fragmentsForPattern(
  fragments: Fragment[],
  pattern: Pattern
): Fragment[] {
  const ids = new Set(pattern.fragmentIds);
  return fragments
    .filter((f) => ids.has(f.id))
    .sort(
      (a, b) =>
        (b.scores[pattern.entry.label] ?? 0) -
        (a.scores[pattern.entry.label] ?? 0)
    );
}

export function poolSummary(fragments: Fragment[]): string {
  if (fragments.length === 0) {
    return "Your pool is waiting for its first pieces.";
  }
  if (fragments.length < 4) {
    return "Just getting started — keep adding.";
  }

  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const recent = fragments.filter((f) => f.addedAt > weekAgo).length;

  if (recent >= 5) return "A lot happened last week.";
  if (recent >= 2) return "Something's been building lately.";
  return `${fragments.length} pieces in your pool.`;
}
