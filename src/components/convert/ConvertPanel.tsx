import { targetsFor } from "../../lib/formats";
import { showInFolder, isDesktop } from "../../lib/platform";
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
  const { files, running, pending } = queue;

  return (
    <>
      <div className="scroll">
        <Dropzone onFiles={queue.add} compact={files.length > 0} />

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
            {isDesktop && <button className="link" onClick={onChooseFolder}>Change</button>}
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
