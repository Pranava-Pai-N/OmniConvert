import { useEffect, useState } from "react";
import { canChooseFolder, isDesktop, saveFile, showInFolder } from "../../lib/platform";
import { drawQrCode, qrBlob, type QrFormat } from "../../lib/qrConverter";
import type { HistoryEntry } from "../../lib/types";
import { uid } from "../../lib/utils";
import { Icon } from "../ui/Icon";

interface QrPanelProps {
  text: string;
  onText: (text: string) => void;
  folder: string;
  onChooseFolder: () => void;
  onSaved: (entry: HistoryEntry) => void;
}

const outputFormats: QrFormat[] = ["jpg", "png", "webp"];

interface Note {
  status: "done" | "error";
  message: string;
  savedPath?: string;
}

export function QrPanel({ text, onText, folder, onChooseFolder, onSaved }: QrPanelProps) {
  const [preview, setPreview] = useState<string>("");
  const [fileName, setFilename] = useState<string>("Sample");
  const [problem, setProblem] = useState<string>("");
  const [note, setNote] = useState<Note | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setNote(null);
    setProblem("");
    if (!text.trim()) {
      setPreview("");
      return;
    }
    let stale = false;
    drawQrCode(text).then(
      (canvas) => { if (!stale) setPreview(canvas.toDataURL()); },
      (e) => {
        if (stale) return;
        setPreview("");
        setProblem(e instanceof Error ? e.message : String(e));
      },
    );
    return () => { stale = true; };
  }, [text]);

  const save = async (format: QrFormat) => {
    const stem = fileName.replace(/\.(png|jpe?g)$/i, "").replace(/[\\/:*?"<>|]/g, "-").trim();
    const name = `${stem || "qrcode"}.${format}`;
    const base = { id: uid(), name, source: "txt", target: format };
    setSaving(true);
    try {
      const savedPath = await saveFile(name, await qrBlob(text, format), folder);
      setNote({ status: "done", message: `Saved: ${savedPath}`, savedPath });
      onSaved({ ...base, status: "done", savedPath, finishedAt: Date.now() });
    } catch (e) {
      setNote({ status: "error", message: e instanceof Error ? e.message : String(e) });
      onSaved({ ...base, status: "error", finishedAt: Date.now() });
    }
    setSaving(false);
  };

  return (
    <div className="scroll">
      <div className="qr">
        <header className="qr-head">
          <h2>Generate a QR code</h2>
          <p>Type a link or a note. It never leaves your computer.</p>
        </header>

        <section className="qr-card qr-input">
          <label htmlFor="qr-text">Text or link</label>
          <textarea id="qr-text" value={text} autoFocus spellCheck={false} placeholder="https://example.com" onChange={(e) => onText(e.target.value)} />
          <div className="qr-meta">
            <span>{text.length} {text.length === 1 ? "character" : "characters"}</span>
            <button className="link" onClick={() => onText("")} disabled={!text}>Clear</button>
          </div>
          <label htmlFor="qr-name">File name</label>
          <input id="qr-name" type="text" value={fileName} spellCheck={false} placeholder="qrcode" onChange={(e) => setFilename(e.target.value)} />
        </section>

        <section className="qr-card qr-output" aria-label="QR code">
          <div className={`qr-frame ${preview ? "" : "qr-frame-empty"}`}>
            {preview ? <img src={preview} alt="QR code of your text" /> : (
              <div role="status">
                <Icon name="qr" size={44} strokeWidth={1.2} />
                <p>{problem || "Your code appears here as you type"}</p>
              </div>
            )}
          </div>
          <div className="qr-buttons">
            {outputFormats.map((op: QrFormat) => (
              <button
                key={op}
                type="button"
                className="btn btn-icon"
                onClick={() => save(op)}
                disabled={!preview || saving}
              >
                <Icon name="download" size={16} />
                Save {op.toUpperCase()}
              </button>
            ))}

          </div>
          <div className="destination">
            <span title={folder}>Save to <strong>{folder || "Downloads"}</strong></span>
            {canChooseFolder && <button className="link" onClick={onChooseFolder}>Change</button>}
          </div>
          {note && (
            <div className={`qr-note qr-note-${note.status}`} role="status">
              <span>{note.message}</span>
              {isDesktop && note.savedPath && (
                <button className="btn btn-icon" title="Show in folder" aria-label="Show in folder" onClick={() => showInFolder(note.savedPath!)}>
                  <Icon name="folder" size={15} />
                </button>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
