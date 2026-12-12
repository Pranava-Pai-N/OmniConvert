import { canChooseFolder, isDesktop } from "../../lib/platform";
import type { Theme } from "../../lib/types";

interface SettingsPanelProps {
  theme: Theme;
  onTheme: (theme: Theme) => void;
  folder: string;
  onChooseFolder: () => void;
  onResetFolder: () => void;
}

export function SettingsPanel({ theme, onTheme, folder, onChooseFolder, onResetFolder }: SettingsPanelProps) {
  return (
    <div className="scroll">
      <div className="setting">
        <div>
          <label htmlFor="theme">Theme</label>
          <p>System follows your computer’s setting.</p>
        </div>
        <select id="theme" value={theme} onChange={(e) => onTheme(e.target.value as Theme)}>
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </div>
      <div className="setting setting-stack">
        <div>
          <label htmlFor="folder">Output folder</label>
          <p>Where converted files are saved. Existing files are never overwritten.</p>
        </div>
        <div className="folder-row">
          <input id="folder" className="path" readOnly value={folder || "Downloads (default)"} title={folder} />
          <button className="btn btn-primary" onClick={onChooseFolder} disabled={!canChooseFolder}>Change folder</button>
          {folder && <button className="btn" onClick={onResetFolder}>Use Downloads</button>}
        </div>
        {!isDesktop && (
          <p>
            {canChooseFolder
              ? "In the browser this choice lasts until you reload the page. Browsers block the Downloads folder itself, so pick another folder or a subfolder."
              : "This browser can’t pick a folder. Use Chrome, Edge or the desktop app."}
          </p>
        )}
      </div>
      <p className="about">OmniConvert {__APP_VERSION__}. Everything is converted on this computer.</p>
    </div>
  );
}
