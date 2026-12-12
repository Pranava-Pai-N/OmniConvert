import { invoke, isTauri } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import { revealItemInDir } from "@tauri-apps/plugin-opener";

/** False when the UI runs in an ordinary browser through `pnpm dev`. */
export const isDesktop = isTauri();

/** Saves without overwriting and returns where the file went. */
export async function saveFile(name: string, blob: Blob, folder: string): Promise<string> {
  if (!isDesktop) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return name;
  }
  return invoke<string>("save_file", new Uint8Array(await blob.arrayBuffer()), {
    headers: { "x-name": encodeURIComponent(name), "x-folder": encodeURIComponent(folder) },
  });
}

export async function chooseFolder(): Promise<string | null> {
  return isDesktop ? open({ directory: true, title: "Save converted files to" }) : null;
}

export async function showInFolder(path: string): Promise<void> {
  if (isDesktop) await revealItemInDir(path);
}
