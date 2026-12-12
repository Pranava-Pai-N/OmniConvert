import { isDesktop, showInFolder } from "../../lib/platform";
import type { HistoryEntry } from "../../lib/types";
import { FormatTile } from "../ui/FormatTile";
import { Icon } from "../ui/Icon";

export function HistoryPanel({ history, onClear }: { history: HistoryEntry[]; onClear: () => void }) {
  if (history.length === 0) {
    return <div className="scroll"><p className="empty">Files you convert will be listed here.</p></div>;
  }
  return (
    <div className="scroll">
      <ul className="list">
        {history.map((h) => (
          <li key={h.id} className={`row row-${h.status}`}>
            <FormatTile ext={h.target} />
            <div className="row-main">
              <div className="row-name" title={h.name}>{h.name}</div>
              <div className="row-note">
                {h.status === "done" ? "Converted" : "Failed"} from {h.source.toUpperCase()} on {new Date(h.finishedAt).toLocaleString()}
              </div>
            </div>
            {isDesktop && h.savedPath && (
              <button className="btn btn-icon" title="Show in folder" aria-label="Show in folder" onClick={() => showInFolder(h.savedPath!)}>
                <Icon name="folder" size={15} />
              </button>
            )}
          </li>
        ))}
      </ul>
      <button className="btn" onClick={onClear}>Clear history</button>
    </div>
  );
}
