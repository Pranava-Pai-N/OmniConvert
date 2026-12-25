import { useState } from "react";
import { ConvertPanel } from "./components/convert/ConvertPanel";
import { HistoryPanel } from "./components/history/HistoryPanel";
import { TopNav } from "./components/layout/TopNav";
import { QrPanel } from "./components/qr/QrPanel";
import { SettingsPanel } from "./components/settings/SettingsPanel";
import { useQueue } from "./hooks/useQueue";
import { useStored } from "./hooks/useStored";
import { useTheme } from "./hooks/useTheme";
import { chooseFolder, isDesktop } from "./lib/platform";
import type { HistoryEntry, NavBarView } from "./lib/types";
import "@fontsource-variable/bricolage-grotesque";
import "./styles/globals.css";

export default function App() {
  const [view, setView] = useState<NavBarView>("convert");
  const [savedFolder, setSavedFolder] = useStored("omniconvert.folder", "");
  const [sessionFolder, setSessionFolder] = useState("");
  const folder = isDesktop ? savedFolder : sessionFolder;
  const setFolder = isDesktop ? setSavedFolder : setSessionFolder;
  const [history, setHistory] = useStored<HistoryEntry[]>("omniconvert.history", []);
  const { theme, setTheme } = useTheme();
  const addHistory = (entry: HistoryEntry) => setHistory((prev) => [entry, ...prev].slice(0, 200));
  const queue = useQueue(folder, addHistory);
  const [qrText, setQrText] = useState<string>("");

  const pickFolder = async () => {
    const picked = await chooseFolder();
    if (picked)
      setFolder(picked);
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
        {view === "qr" && <QrPanel text={qrText} onText={setQrText} folder={folder} onChooseFolder={pickFolder} onSaved={addHistory} />}
        {view === "history" && <HistoryPanel history={history} onClear={() => setHistory([])} />}
        {view === "settings" && (
          <SettingsPanel theme={theme} onTheme={setTheme} folder={folder} onChooseFolder={pickFolder} onResetFolder={() => setFolder("")} />
        )}
      </main>
    </div>
  );
}
