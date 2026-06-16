# Echo — a serendipity engine (MVP)

A small, contemplative tool that helps you notice the hidden rhymes across the
images you've collected. It studies how each image *feels* — its light, color,
mood, composition, material — then surfaces pairs that feel alike but come from
far apart in time. It names the **link** between them and leaves the meaning
entirely to you.

> The point isn't to tell you who you are. It's to help you notice something you
> would have otherwise missed.

## Running it (in Cursor)

1. Open this folder in Cursor (`File → Open Folder`).
2. Open a terminal (`Ctrl/Cmd + \``) and install dependencies:
   ```bash
   npm install
   ```
3. Start it:
   ```bash
   npm run dev
   ```
4. Open the printed local URL (usually `http://localhost:5173`).

**First run:** the very first time you add an image, the browser downloads a
small vision model (~50 MB, CLIP) and caches it. That step is one-time and shows
a progress bar. Everything after is fast.

## How it works

- **In-browser AI, no keys, nothing uploaded.** It uses `@xenova/transformers`
  to run CLIP locally in your browser. Your images never leave your device. This
  is deliberate — the product is positioned against extractive algorithms, so
  privacy is part of the design, not a footnote.
- **Tagging** (`src/lib/embeddings.ts` + `src/lib/vocabulary.ts`): each image is
  scored against a vocabulary of *atmospheric* qualities (e.g. "soft diffused
  light", "warm muted tones", "a lonely stillness"). That score vector is the
  image's fingerprint.
- **The discovery engine** (`src/lib/discovery.ts`): the core idea. A discovery
  is a pair with **high similarity in feel** but **high distance in time**.
  Similarity alone is boring (near-duplicates); distance alone is random. The
  surprise lives in the product of the two. Tuning knobs are at the top of that
  file (`SIMILARITY_SHARPEN`, `DISTANCE_FLOOR`, `YEAR_SCALE`).
- **Naming the link, not the verdict.** The app describes *what* two images
  share ("Both hold soft, diffused light and a lonely stillness") and then asks
  an open question. It never says what that means about you. That line is the
  whole design philosophy in one decision.

Time distance comes from each file's `lastModified` date, so importing a slice
of a real photo library gives you genuine years-apart rhymes out of the box.

## Project map

```
src/
  App.tsx                 state, persistence, navigation
  components/
    AddView.tsx           import + tag images
    DiscoverView.tsx      the heart: surfaces a surprising pair
    CollectionView.tsx    the corpus grid
  lib/
    embeddings.ts         in-browser CLIP tagging
    vocabulary.ts         the atmospheric descriptors
    discovery.ts          similar-but-distant pairing engine
    store.ts              IndexedDB persistence (idb-keyval)
    files.ts              small helpers
    types.ts              shared types
```

## Deliberately NOT in this MVP

No sharing/social, no cross-modal (audio/text) connections, no "profile of who
you are" dashboard, no notifications or engagement loops. Those were cut on
purpose — see the scope discussion that produced this build.

## Likely next steps

- Tune the discovery scoring against a real collection (the constants in
  `discovery.ts`).
- Swap the vocabulary fingerprint for raw CLIP image embeddings if you want
  finer similarity (more accurate, slightly less interpretable links).
- Add an optional LLM pass to phrase the link line more poetically — keeping the
  "link, not verdict" rule.
