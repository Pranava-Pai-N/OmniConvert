import { familyOf, targetsFor } from "../../lib/formats";
import { canChooseFolder, showInFolder, isDesktop } from "../../lib/platform";
import type { Queue } from "../../hooks/useQueue";
import { formatBytes } from "../../lib/utils";
import { Dropzone } from "../ui/Dropzone";
import { FormatTile } from "../ui/FormatTile";
import { Icon } from "../ui/Icon";

interface ConvertPanelProps {
  queue: Queue;
  folder: string;
  onChooseFolder: () => void;
}

export function ConvertPanel({ queue, folder, onChooseFolder }: ConvertPanelProps) {
  const { files, running, pending, image } = queue;
  const allTargets = [...new Set(files.flatMap((f) => targetsFor(f.source)))];
  const hasImages = files.some((f) => familyOf(f.source) === "image");

  return (
    <>
      <div className="scroll">
        <Dropzone onFiles={queue.add} compact={files.length > 0} />

        {allTargets.length > 0 && (
          <div className="options">
            <label>
              Set all to
              <select value="" disabled={running} onChange={(e) => queue.setAll(e.target.value)}>
                <option value="" disabled>Choose…</option>
                {allTargets.map((t) => <option key={t} value={t}>{t.toUpperCase()}</option>)}
              </select>
            </label>
            {hasImages && (
              <>
                <label>
                  Image size
                  <select value={image.maxSide} disabled={running} onChange={(e) => queue.setImageOptions({ maxSide: Number(e.target.value) })}>
                    <option value={0}>Original</option>
                    {[3840, 1920, 1280, 800].map((n) => <option key={n} value={n}>Up to {n} px</option>)}
                  </select>
                </label>
                <label title="Applies to JPG and WebP">
                  JPG and WebP quality
                  <select value={image.quality} disabled={running} onChange={(e) => queue.setImageOptions({ quality: Number(e.target.value) })}>
                    <option value={92}>High</option>
                    <option value={80}>Medium</option>
                    <option value={60}>Small file</option>
                  </select>
                </label>
              </>
            )}
          </div>
        )}

        {files.length > 0 && (
          <ul className="list" aria-label="Files to convert">
            {files.map((f) => (
              <li key={f.id} className={`row row-${f.status}`}>
                <FormatTile ext={f.source} />
                <div className="row-main">
                  <div className="row-name" title={f.file.name}>{f.file.name}</div>
                  <div className="row-note" role="status">
                    {f.status === "error" ? f.error
                      : f.status === "converting" ? "Converting…"
                      : f.status === "done" ? `Saved: ${f.savedPath}`
                      : f.target ? formatBytes(f.file.size)
                      : "This file type isn’t supported yet"}
                  </div>
                </div>
                {f.target && (
                  <label className="row-target">
                    to
                    <select value={f.target} disabled={running} onChange={(e) => queue.setTarget(f.id, e.target.value)}>
                      {targetsFor(f.source).map((t) => <option key={t} value={t}>{t.toUpperCase()}</option>)}
                    </select>
                  </label>
                )}
                <div className="row-actions">
                  {isDesktop && f.status === "done" && f.savedPath && (
                    <button className="btn btn-icon" title="Show in folder" aria-label="Show in folder" onClick={() => showInFolder(f.savedPath!)}>
                      <Icon name="folder" size={15} />
                    </button>
                  )}
                  <button className="btn btn-icon" aria-label={`Remove ${f.file.name}`} disabled={running} onClick={() => queue.remove(f.id)}>
                    <Icon name="close" size={15} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {files.length > 0 && (
        <footer className="actionbar">
          <div className="destination">
            <span title={folder}>Save to <strong>{folder || "Downloads"}</strong></span>
            {canChooseFolder && <button className="link" onClick={onChooseFolder}>Change</button>}
          </div>
          <button className="btn" onClick={queue.clear} disabled={running}>Clear list</button>
          {running ? (
            <button className="btn" onClick={queue.stop}>Stop after this file</button>
          ) : (
            <button className="btn btn-primary" onClick={queue.convertAll} disabled={pending === 0}>
              {pending === 0 ? "Convert" : `Convert ${pending} ${pending === 1 ? "file" : "files"}`}
            </button>
          )}
        </footer>
      )}
    </>
  );
}
