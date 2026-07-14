# AGENTS.md

## Cursor Cloud specific instructions

Echo (`echo-serendipity-mvp`) is a **client-only** Vite + React + TypeScript SPA. There is no backend, database server, or auth — all state lives in the browser (IndexedDB via `idb-keyval`).

### Services
Only one process is needed for local development: the Vite dev server.

- Run the dev server: `npm run dev` (serves at `http://localhost:5173`; `vite.config.ts` sets `strictPort: true`, so the app fails rather than falling back if 5173 is taken — free the port instead of expecting another).
- Type-check + production build: `npm run build` (`tsc -b && vite build`). This is also the closest thing to a lint check.
- There is **no lint script and no test suite** in this repo (no ESLint config, no test files). Use `npm run build` for static verification.

### Non-obvious gotchas
- **First image import downloads a ~50 MB CLIP model at runtime**, in the browser, from `cdn.jsdelivr.net` (ONNX WASM) and Hugging Face (`Xenova/clip-vit-base-patch32` weights). Network access to those hosts is required the first time you exercise the Add/Discover flow; it is browser-cached afterward. See `src/lib/embeddings.ts`.
- Time-distance in the Discover engine comes from each imported file's `lastModified` date (`src/lib/AddSheet.tsx` uses `file.lastModified`). To make a "years apart" discovery pair appear during testing, import image files whose filesystem modification times are set far apart (e.g. `touch -d`).
- `vite.config.ts` aliases `onnxruntime-web`/`onnxruntime-node` to prebuilt bundles on purpose — transformers.js breaks if Vite bundles its ESM sources. Don't "clean up" those aliases.
- To fully reset app state, clear the browser's IndexedDB (keys `echo:fragments`, `echo:reflections`); there is no server-side data to reset.
