import { useEffect, useRef, useState } from "react";
import type { Tool } from "../../lib/formats";
import { ToolCatalog } from "./ToolCatalog";

interface DropzoneProps {
  onFiles: (files: File[], target?: string) => void;
  compact: boolean;
}

export function Dropzone({ onFiles, compact }: DropzoneProps) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const targetRef = useRef<string | undefined>(undefined);

  const browse = (tool?: Tool) => {
    const input = inputRef.current;
    if (!input) return;
    targetRef.current = tool?.to;
    input.accept = tool?.accept ?? "";
    input.click();
  };

  const take = (list: FileList | null, target?: string) => {
    const files = Array.from(list ?? []);
    if (files.length) onFiles(files, target);
  };

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const files = Array.from(e.clipboardData?.files ?? []);
      if (files.length) onFiles(files);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [onFiles]);

  const dropArea = (
    <div className="drop">
      <strong>{dragging ? "Release to add" : compact ? "Add more files" : "Toss files here"}</strong>
      {!compact && <span>paste with Ctrl+V, or</span>}
      <button className="btn btn-primary" onClick={() => browse()}>Choose files</button>
    </div>
  );

  return (
    <div
      className={`dropzone ${compact ? "compact" : "landing"} ${dragging ? "dragging" : ""}`}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false); }}
      onDrop={(e) => { e.preventDefault(); setDragging(false); take(e.dataTransfer.files); }}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        hidden
        onChange={(e) => { take(e.target.files, targetRef.current); e.target.value = ""; }}
      />

      {compact ? dropArea : (
        <>
          <div className="intro">
            <div>
              <h2>Convert stuff. Upload nothing.</h2>
              <p>Your files stay home on your own computer, where they belong. No clouds were bothered.</p>
              <ul className="points">
                <li>Works offline</li>
                <li>No account</li>
                <li>Originals stay untouched</li>
              </ul>
            </div>
            {dropArea}
          </div>

          <ToolCatalog onPick={browse} />

          <section className="steps" aria-labelledby="how">
            <h3 id="how">How it works</h3>
            <ol>
              <li><strong>Add your files</strong><span>Drag them in, or pick a tool to choose them.</span></li>
              <li><strong>Pick a format</strong><span>Each file has its own output setting.</span></li>
              <li><strong>Convert</strong><span>Results are saved to your Downloads folder or one you choose.</span></li>
            </ol>
          </section>
        </>
      )}
    </div>
  );
}
