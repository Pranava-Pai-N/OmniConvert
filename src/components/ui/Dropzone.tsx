import { useRef, useState } from "react";
import { FormatTile } from "./FormatTile";

export function Dropzone({ onFiles, compact }: { onFiles: (files: File[]) => void; compact: boolean }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const take = (list: FileList | null) => {
    const files = Array.from(list ?? []);
    if (files.length) onFiles(files);
  };

  return (
    <div
      className={`dropzone ${compact ? "compact" : ""} ${dragging ? "dragging" : ""}`}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); take(e.dataTransfer.files); }}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        hidden
        onChange={(e) => { take(e.target.files); e.target.value = ""; }}
      />
      {!compact && (
        <div className="fan" aria-hidden="true">
          <FormatTile ext="png" />
          <FormatTile ext="csv" />
          <FormatTile ext="md" />
        </div>
      )}
      <div>
        <h2>{dragging ? "Release to add" : compact ? "Drop more files" : "Drop files here"}</h2>
        {!compact && <p>Images, CSV, JSON, Markdown, HTML and text. Your files never leave this computer.</p>}
      </div>
      <button className={compact ? "btn" : "btn btn-primary"} onClick={() => inputRef.current?.click()}>
        Choose files
      </button>
    </div>
  );
}
