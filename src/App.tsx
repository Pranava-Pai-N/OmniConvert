import { useState } from "react";
import { ConvertPanel } from "./components/convert/ConvertPanel";
import { HistoryPanel } from "./components/history/HistoryPanel";
import { TopNav } from "./components/layout/TopNav";
import { SettingsPanel } from "./components/settings/SettingsPanel";
import { useQueue } from "./hooks/useQueue";
import { useStored } from "./hooks/useStored";
import { useTheme } from "./hooks/useTheme";
import { chooseFolder, isDesktop } from "./lib/platform";
import type { HistoryEntry, View } from "./lib/types";
import "@fontsource-variable/bricolage-grotesque";
import "./styles/globals.css";

export default function App() {
  const [view, setView] = useState<View>("convert");
  // The desktop app remembers the folder. A browser only grants it until the page reloads.
  const [savedFolder, setSavedFolder] = useStored("omniconvert.folder", "");
  const [sessionFolder, setSessionFolder] = useState("");
  const folder = isDesktop ? savedFolder : sessionFolder;
  const setFolder = isDesktop ? setSavedFolder : setSessionFolder;
  const [history, setHistory] = useStored<HistoryEntry[]>("omniconvert.history", []);
  const { theme, setTheme } = useTheme();
  const queue = useQueue(folder, (entry) => setHistory((prev) => [entry, ...prev].slice(0, 200)));

  const pickFolder = async () => {
    const picked = await chooseFolder();
    if (picked) setFolder(picked);
  };

  return (
    <div className="app">
      <TopNav
        view={view}
        onChange={setView}
        counts={{ convert: queue.files.length, history: history.length }}
        converting={queue.running}
        onAddFiles={queue.add}
        onToggleTheme={() => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark")}
      />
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
