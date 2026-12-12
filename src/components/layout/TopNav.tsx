import { Icon } from "../ui/Icon";
import type { View } from "../../lib/types";

const NAV: { id: View; label: string }[] = [
  { id: "convert", label: "Convert" },
  { id: "history", label: "History" },
  { id: "settings", label: "Settings" },
];

export function TopNav({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  return (
    <header className="topnav">
      <span className="brand">OmniConvert</span>
      <nav>
        {NAV.map((n) => (
          <button key={n.id} className="tab" aria-current={view === n.id ? "page" : undefined} onClick={() => onChange(n.id)}>
            <Icon name={n.id} size={16} />
            {n.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
