export type ConversionStatus = "idle" | "converting" | "done" | "error";

export interface FileItem {
  id: string;
  file: File;
  source: string;
  /** null when OmniConvert cannot convert this file type yet. */
  target: string | null;
  status: ConversionStatus;
  savedPath?: string;
  error?: string;
}

export interface HistoryEntry {
  id: string;
  name: string;
  source: string;
  target: string;
  status: "done" | "error";
  savedPath?: string;
  finishedAt: number;
}

export type Theme = "dark" | "light" | "system";

export type View = "convert" | "history" | "settings";
