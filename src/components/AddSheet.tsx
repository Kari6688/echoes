import { useEffect, useRef, useState } from "react";
import type { Fragment } from "../lib/types";
import { scoreImage, type ProgressCb } from "../lib/embeddings";
import {
  friendlyError,
  isImageFile,
  makeId,
  prepareImageFile,
} from "../lib/files";

interface Props {
  open: boolean;
  count: number;
  onClose: () => void;
  onAdd: (fragments: Fragment[]) => void;
}

export default function AddSheet({ open, count, onClose, onAdd }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setError("");
      setStatus("");
    }
  }, [open]);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;

    const list = Array.from(files);
    const imageFiles = list.filter(isImageFile);

    if (imageFiles.length === 0) {
      setError("No supported images found. Try JPG, PNG, or WebP.");
      return;
    }

    setBusy(true);
    setError("");
    setStatus("Starting…");
    setProgress(0);

    const added: Fragment[] = [];
    const failures: string[] = [];

    const onProgress: ProgressCb = (s, p) => {
      setStatus(s);
      if (typeof p === "number") setProgress(p);
    };

    for (let i = 0; i < imageFiles.length; i++) {
      const file = imageFiles[i];
      setStatus(`Preparing image ${i + 1} of ${imageFiles.length}…`);
      try {
        const dataUrl = await prepareImageFile(file);
        const scores = await scoreImage(dataUrl, onProgress);
        added.push({
          id: makeId(),
          dataUrl,
          takenAt: file.lastModified || Date.now(),
          addedAt: Date.now(),
          scores,
        });
      } catch (err) {
        console.error("Failed on", file.name, err);
        failures.push(`${file.name}: ${friendlyError(err)}`);
      }
    }

    if (added.length > 0) {
      onAdd(added);
      setStatus(`Added ${added.length}.`);
      setProgress(0);
      setBusy(false);
      onClose();
      return;
    }

    setBusy(false);
    setProgress(0);
    setStatus("");
    setError(
      failures[0] ??
        "Could not process those images. Check your connection for the first-time model download."
    );
  }

  function openPicker() {
    if (busy) return;
    inputRef.current?.click();
  }

  return (
    <div
      className={`sheet-backdrop ${open ? "is-open" : ""}`}
      aria-hidden={!open}
      onClick={busy || !open ? undefined : onClose}
    >
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <h2 className="sheet-title">Add to your pool</h2>
        <p className="sheet-sub">
          Screenshots, photos, Pinterest saves — anything visual. Stays on your
          device.
        </p>

        <input
          ref={inputRef}
          type="file"
          accept="image/*,.jpg,.jpeg,.png,.webp,.gif,.heic,.heif"
          multiple
          disabled={busy}
          className="file-input-hidden"
          onChange={(e) => {
            void handleFiles(e.target.files);
            e.target.value = "";
          }}
        />

        <button
          type="button"
          className={`dropzone ${busy ? "is-busy" : ""}`}
          disabled={busy}
          onClick={openPicker}
        >
          <span className="dropzone-mark">+</span>
          <span className="dropzone-text">
            {busy ? "Working…" : "Choose images"}
          </span>
          <span className="dropzone-sub">JPG, PNG, WebP, or screenshots</span>
        </button>

        {busy && (
          <div className="progress">
            <div className="progress-status">{status}</div>
            {progress > 0 && progress < 100 && (
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
          </div>
        )}

        {!busy && status && !error && (
          <p className="muted sheet-status">{status}</p>
        )}

        {error && <p className="sheet-error">{error}</p>}

        <p className="sheet-footnote">
          {count === 0
            ? "First run downloads a small vision model (~50 MB), then works offline."
            : `${count} ${count === 1 ? "piece" : "pieces"} in your pool.`}
        </p>

        {!busy && (
          <button className="sheet-cancel" onClick={onClose}>
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
