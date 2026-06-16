// The descriptors the model scores every image against. These are chosen to be
// *atmospheric* (light, color, mood, composition, material) rather than literal
// subjects — because the point is to surface how things FEEL alike, not what
// they literally depict. This is also the source of the "link" line shown to the
// user: the engine names the shared quality, never a conclusion about the person.

export interface VocabEntry {
  /** The label the model scores against (kept short and concrete for CLIP). */
  label: string;
  /** A natural phrase used when describing a link to the user. */
  phrase: string;
  group: "light" | "color" | "mood" | "composition" | "material";
}

export const VOCAB_ENTRIES: VocabEntry[] = [
  // light
  { label: "soft diffused light", phrase: "soft, diffused light", group: "light" },
  { label: "warm golden hour light", phrase: "a warm golden-hour glow", group: "light" },
  { label: "cool blue light", phrase: "a cool, blue light", group: "light" },
  { label: "dim low light", phrase: "a dim, low light", group: "light" },
  { label: "harsh bright sunlight", phrase: "harsh, bright sun", group: "light" },
  { label: "dramatic deep shadows", phrase: "deep, dramatic shadows", group: "light" },

  // color
  { label: "warm muted tones", phrase: "warm, muted tones", group: "color" },
  { label: "cool desaturated tones", phrase: "cool, washed-out color", group: "color" },
  { label: "vivid saturated colors", phrase: "vivid, saturated color", group: "color" },
  { label: "earthy natural tones", phrase: "earthy, natural tones", group: "color" },
  { label: "pale pastel palette", phrase: "a pale, pastel palette", group: "color" },
  { label: "near monochrome", phrase: "an almost monochrome feel", group: "color" },

  // mood
  { label: "calm and serene", phrase: "a calm, serene quiet", group: "mood" },
  { label: "lonely and still", phrase: "a lonely stillness", group: "mood" },
  { label: "nostalgic and faded", phrase: "something nostalgic and faded", group: "mood" },
  { label: "energetic and busy", phrase: "an energetic busyness", group: "mood" },
  { label: "intimate and close", phrase: "an intimate closeness", group: "mood" },
  { label: "vast and open", phrase: "a vast openness", group: "mood" },

  // composition
  { label: "minimal empty space", phrase: "a lot of empty space", group: "composition" },
  { label: "dense and cluttered", phrase: "a dense, layered frame", group: "composition" },
  { label: "strong symmetry", phrase: "strong symmetry", group: "composition" },
  { label: "repeating patterns", phrase: "repeating patterns", group: "composition" },
  { label: "a single centered subject", phrase: "a single, centered subject", group: "composition" },
  { label: "strong leading lines", phrase: "strong leading lines", group: "composition" },

  // material
  { label: "natural organic forms", phrase: "natural, organic forms", group: "material" },
  { label: "man made architecture", phrase: "built, architectural forms", group: "material" },
  { label: "weathered and aged surfaces", phrase: "weathered, aged surfaces", group: "material" },
  { label: "clean modern surfaces", phrase: "clean, modern surfaces", group: "material" },
  { label: "reflective glass or water", phrase: "reflective glass or water", group: "material" },
  { label: "soft textiles or skin", phrase: "soft textiles or skin", group: "material" },

  // design-specific (for pattern insights creatives recognize)
  {
    label: "bold graphic typography",
    phrase: "bold, graphic typography",
    group: "composition",
  },
  {
    label: "minimal clean typography",
    phrase: "minimal, clean typography",
    group: "composition",
  },
  {
    label: "cozy cafe interior",
    phrase: "cozy café interiors",
    group: "material",
  },
  {
    label: "curved organic shapes",
    phrase: "warm colors and curved forms",
    group: "material",
  },
  {
    label: "brutalist concrete forms",
    phrase: "brutalist concrete and typography",
    group: "material",
  },
];

export const VOCAB: string[] = VOCAB_ENTRIES.map((e) => e.label);

const PHRASE_BY_LABEL = new Map(VOCAB_ENTRIES.map((e) => [e.label, e.phrase]));
export function phraseFor(label: string): string {
  return PHRASE_BY_LABEL.get(label) ?? label;
}
