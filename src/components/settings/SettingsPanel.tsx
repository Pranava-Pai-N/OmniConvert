import { isDesktop } from "../../lib/platform";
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
      <div className="setting">
        <div>
          <span className="setting-name">Save converted files to</span>
          <p>{folder || "Your Downloads folder"}. Existing files are never overwritten.</p>
        </div>
        {isDesktop && (
          <div className="row-actions">
            {folder && <button className="btn" onClick={onResetFolder}>Use Downloads</button>}
            <button className="btn" onClick={onChooseFolder}>Choose folder</button>
          </div>
        )}
      </div>
      <p className="about">OmniConvert {__APP_VERSION__}. Everything is converted on this computer.</p>
    </div>
  );
}
