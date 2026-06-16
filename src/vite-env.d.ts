/// <reference types="vite/client" />

declare module "@xenova/transformers/dist/transformers.js" {
  export const pipeline: (
    task: string,
    model: string,
    options?: Record<string, unknown>
  ) => Promise<
    (
      input: string,
      labels: string[]
    ) => Promise<Array<{ label: string; score: number }>>
  >;
  export const env: {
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
}
