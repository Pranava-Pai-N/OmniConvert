import { useState } from "react";
import { familyOf, SECTIONS } from "../../lib/formats";
import { isDesktop, showInFolder } from "../../lib/platform";
import type { HistoryEntry } from "../../lib/types";
import { FormatTile } from "../ui/FormatTile";
import { Icon } from "../ui/Icon";
import { TypeFilter } from "../ui/TypeFilter";

export function HistoryPanel({ history, onClear }: { history: HistoryEntry[]; onClear: () => void }) {
  const [category, setCategory] = useState("all");
  const [type, setType] = useState("");

  const inCategory = history.filter((h) => category === "all" || familyOf(h.source) === category);
  const types = [...new Set(inCategory.map((h) => h.source))];
  const shown = inCategory.filter((h) => !type || h.source === type);
  const categories = SECTIONS.filter((s) => history.some((h) => familyOf(h.source) === s.id));

  if (history.length === 0) {
    return <div className="scroll"><p className="empty">Files you convert or generate will be listed here. All files stay in your browser</p></div>;
  }
  return (
    <div className="scroll">
      <div className="filters" role="group" aria-label="Category">
        {[{ id: "all", title: "All" }, ...categories].map((s) => (
          <button key={s.id} className="filter" aria-pressed={category === s.id} onClick={() => { setCategory(s.id); setType(""); }}>
            {s.title}
          </button>
        ))}
      </div>
      {category !== "all" && <TypeFilter types={types} value={type} onChange={setType} />}
      <ul className="list">
        {shown.map((h) => (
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
      <button className="btn" onClick={() => { setCategory("all"); setType(""); onClear(); }}>Clear history</button>
    </div>
  );
}
