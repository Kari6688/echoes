import { VOCAB } from "./vocabulary";

export type ProgressCb = (status: string, progress?: number) => void;

let classifierPromise: Promise<any> | null = null;

const MODEL_ID = "Xenova/clip-vit-base-patch32";
const TRANSFORMERS_VERSION = "2.17.2";

type TransformersModule = {
  pipeline: (
    task: string,
    model: string,
    options?: Record<string, unknown>
  ) => Promise<any>;
  env: {
    allowLocalModels: boolean;
    allowRemoteModels: boolean;
    useBrowserCache: boolean;
    backends: {
      onnx: {
        wasm: {
          wasmPaths: string;
          numThreads?: number;
        };
      };
    };
  };
};

async function loadTransformers(): Promise<TransformersModule> {
  // Prebuilt webpack bundle — avoids Vite breaking onnxruntime-common imports.
  const mod = await import("@xenova/transformers/dist/transformers.js");
  const { pipeline, env } = mod as TransformersModule;

  env.allowLocalModels = false;
  env.allowRemoteModels = true;
  env.useBrowserCache = true;
  env.backends.onnx.wasm.wasmPaths = `https://cdn.jsdelivr.net/npm/@xenova/transformers@${TRANSFORMERS_VERSION}/dist/`;
  env.backends.onnx.wasm.numThreads = 1;

  return { pipeline, env };
}

export function loadModel(onProgress?: ProgressCb): Promise<any> {
  if (!classifierPromise) {
    classifierPromise = (async () => {
      const { pipeline } = await loadTransformers();
      return pipeline("zero-shot-image-classification", MODEL_ID, {
        progress_callback: (data: {
          status?: string;
          progress?: number;
        }) => {
          if (!onProgress) return;
          if (data.status === "progress" && typeof data.progress === "number") {
            onProgress("Downloading the model (one time)…", data.progress);
          } else if (data.status === "ready") {
            onProgress("Ready", 100);
          }
        },
      });
    })().catch((err) => {
      classifierPromise = null;
      throw new Error(
        `Vision model failed to load. Check your internet connection for the first run. (${err instanceof Error ? err.message : err})`
      );
    });
  }
  return classifierPromise;
}

/**
 * Score one image against the full atmospheric vocabulary.
 * Labels are batched to stay within model limits.
 */
export async function scoreImage(
  imageUrl: string,
  onProgress?: ProgressCb
): Promise<Record<string, number>> {
  onProgress?.("Loading vision model…");
  const classifier = await loadModel(onProgress);
  const scores: Record<string, number> = {};
  const batchSize = 16;

  for (let i = 0; i < VOCAB.length; i += batchSize) {
    const batch = VOCAB.slice(i, i + batchSize);
    onProgress?.(
      `Reading the image (${Math.min(i + batchSize, VOCAB.length)} / ${VOCAB.length})…`,
      Math.round((i / VOCAB.length) * 100)
    );
    const output: Array<{ label: string; score: number }> = await classifier(
      imageUrl,
      batch
    );
    for (const item of output) scores[item.label] = item.score;
  }

  onProgress?.("Done", 100);
  return scores;
}
