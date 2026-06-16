export interface Fragment {
  id: string;
  /** Base64 data URL of the image. Kept local; never leaves the device. */
  dataUrl: string;
  /** Optional small note the person attached. */
  note?: string;
  /** When the source moment happened (from the file's lastModified). ms epoch. */
  takenAt: number;
  /** When it was added to Echo. ms epoch. */
  addedAt: number;
  /** Score across the atmospheric vocabulary (label -> 0..1). */
  scores: Record<string, number>;
}

export interface Reflection {
  pairKey: string;
  text?: string;
  reaction?: "moment" | "miss";
  at: number;
}
