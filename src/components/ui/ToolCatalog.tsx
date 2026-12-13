import { useEffect, useRef, useState } from "react";
import { SECTIONS, type Tool } from "../../lib/formats";
import { FormatTile } from "./FormatTile";
import { TypeFilter } from "./TypeFilter";

const DESCRIPTIONS: Record<string, string> = {
  png: "Lossless quality, keeps transparency",
  jpg: "Smaller photos, transparency turns white",
  webp: "Compact images for websites",
  bmp: "Uncompressed image, transparency turns white",
  ico: "An icon for apps and websites, up to 256 px",
  json: "Each row becomes an object",
  csv: "A comma-separated spreadsheet file",
  tsv: "A tab-separated spreadsheet file",
  html: "A web page with basic formatting",
  txt: "A plain text file",
  md: "A Markdown file with the same text",
};

export function ToolCatalog({ onPick }: { onPick: (tool: Tool) => void }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [type, setType] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const types = [...new Set(SECTIONS.find((s) => s.id === category)?.tools.map((t) => t.from))];

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const sections = SECTIONS.filter((s) => category === "all" || s.id === category)
    .map((s) => ({
      ...s,
      tools: s.tools.filter((t) => (!type || t.from === type) && words.every((w) => `${t.from} to ${t.to} ${s.title}`.toLowerCase().includes(w))),
    }))
    .filter((s) => s.tools.length > 0);

  return (
    <div className="catalog">
      <div className="catalog-bar">
        <div className="filters" role="group" aria-label="Category">
          {[{ id: "all", title: "All" }, ...SECTIONS].map((s) => (
            <button key={s.id} className="filter" aria-pressed={category === s.id} onClick={() => { setCategory(s.id); setType(""); }}>
              {s.title}
            </button>
          ))}
        </div>
        <label className="search">
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tools, e.g. png to jpg"
            aria-label="Search tools"
          />
          <kbd>Ctrl K</kbd>
        </label>
      </div>

      {types.length > 1 && <TypeFilter types={types} value={type} onChange={setType} />}

      {sections.length === 0 && <p className="empty">No tool matches “{query}”.</p>}

      {sections.map((s) => (
        <section key={s.id} className={`section section-${s.id}`}>
          <h3>
            {s.title}
            <span>{s.tools.length} {s.tools.length === 1 ? "tool" : "tools"}</span>
          </h3>
          <ul className="tools">
            {s.tools.map((tool) => (
              <li key={`${tool.from}-${tool.to}`}>
                <button
                  className="tool"
                  disabled={!tool.accept}
                  onClick={() => onPick(tool)}
                  aria-label={`${tool.from.toUpperCase()} to ${tool.to.toUpperCase()}${tool.accept ? "" : ", planned"}`}
                >
                  <span className="pair">
                    <FormatTile ext={tool.from} />
                    <span className="arrow" aria-hidden="true">→</span>
                    <FormatTile ext={tool.to} />
                  </span>
                  <small>{tool.accept ? DESCRIPTIONS[tool.to] : "Planned"}</small>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
