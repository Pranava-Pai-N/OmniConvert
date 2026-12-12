import { useState } from "react";
import { ConvertPanel } from "./components/convert/ConvertPanel";
import { HistoryPanel } from "./components/history/HistoryPanel";
import { TopNav } from "./components/layout/TopNav";
import { SettingsPanel } from "./components/settings/SettingsPanel";
import { useQueue } from "./hooks/useQueue";
import { useStored } from "./hooks/useStored";
import { useTheme } from "./hooks/useTheme";
import { chooseFolder } from "./lib/platform";
import type { HistoryEntry, View } from "./lib/types";
import "@fontsource-variable/bricolage-grotesque";
import "./styles/globals.css";

export default function App() {
  const [view, setView] = useState<View>("convert");
  const [folder, setFolder] = useStored("omniconvert.folder", "");
  const [history, setHistory] = useStored<HistoryEntry[]>("omniconvert.history", []);
  const { theme, setTheme } = useTheme();
  const queue = useQueue(folder, (entry) => setHistory((prev) => [entry, ...prev].slice(0, 200)));

  const pickFolder = async () => {
    const picked = await chooseFolder();
    if (picked) setFolder(picked);
  };

  return (
    <div className="app">
      <TopNav view={view} onChange={setView} />
      <main>
        {view === "convert" && <ConvertPanel queue={queue} folder={folder} onChooseFolder={pickFolder} />}
        {view === "history" && <HistoryPanel history={history} onClear={() => setHistory([])} />}
        {view === "settings" && (
          <SettingsPanel theme={theme} onTheme={setTheme} folder={folder} onChooseFolder={pickFolder} onResetFolder={() => setFolder("")} />
        )}
      </main>
    </div>
  );
}
