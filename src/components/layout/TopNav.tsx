import { useEffect, useRef } from "react";
import { Icon } from "../ui/Icon";
import type { NavBarView } from "../../lib/types";

const NAV: { id: NavBarView; label: string }[] = [
  { id: "convert", label: "Convert" },
  { id: "qr", label: "QR Code Generator" },
  { id: "history", label: "History" },
  { id: "settings", label: "Settings" },
];

interface TopNavProps {
  view: NavBarView;
  onChange: (v: NavBarView) => void;
  counts: Partial<Record<NavBarView, number>>;
  converting: boolean;
  onAddFiles: (files: File[]) => void;
  onToggleTheme: () => void;
}

export function TopNav({ view, onChange, counts, converting, onAddFiles, onToggleTheme }: TopNavProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "o") {
        e.preventDefault();
        inputRef.current?.click();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="topnav">
      <a href="/" className="brand" onClick={() => onChange("convert")}>
        <span className="brand-mark" aria-hidden="true"><Icon name="convert" size={16} /></span>
        OmniConvert
      </a>

      <nav>
        {NAV.map((n) => (
          <button key={n.id} className="tab" aria-current={view === n.id ? "page" : undefined} onClick={() => onChange(n.id)}>
            <Icon name={n.id} size={16} />
            {n.label}
            {!!counts[n.id] && <span className="count">{counts[n.id]}</span>}
          </button>
        ))}
      </nav>

      <div className="nav-actions">
        {converting && <span className="busy" role="status">Converting…</span>}
        <button className="btn" title="Add files (Ctrl+O)" onClick={() => inputRef.current?.click()}>
          <Icon name="plus" size={15} />
          Add files
        </button>
        <button className="btn btn-icon theme-toggle" title="Switch light or dark" aria-label="Switch light or dark" onClick={onToggleTheme}>
          <span className="to-dark"><Icon name="moon" size={16} /></span>
          <span className="to-light"><Icon name="sun" size={16} /></span>
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          hidden
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            if (files.length) {
              onAddFiles(files);
              onChange("convert");
            }
            e.target.value = "";
          }}
        />
      </div>
    </header>
  );
}
