import { invoke, isTauri } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import { revealItemInDir } from "@tauri-apps/plugin-opener";

/** False when the UI runs in an ordinary browser through `pnpm dev`. */
export const isDesktop = isTauri();

type DirectoryPicker = (options: { mode: "readwrite" }) => Promise<FileSystemDirectoryHandle>;
const pickDirectory = (window as unknown as { showDirectoryPicker?: DirectoryPicker }).showDirectoryPicker;

/** The desktop app, Chrome and Edge can all write to a folder the user picks. */
export const canChooseFolder = isDesktop || !!pickDirectory;

/** Browser only. The browser forgets this when the page reloads. */
let browserFolder: FileSystemDirectoryHandle | null = null;

async function exists(folder: FileSystemDirectoryHandle, name: string): Promise<boolean> {
  try {
    await folder.getFileHandle(name);
    return true;
  } catch (e) {
    if (e instanceof DOMException && e.name === "NotFoundError") return false;
    throw e;
  }
}

/** Saves without overwriting and returns where the file went. */
export async function saveFile(name: string, blob: Blob, folder: string): Promise<string> {
  if (isDesktop) {
    return invoke<string>("save_file", new Uint8Array(await blob.arrayBuffer()), {
      headers: { "x-name": encodeURIComponent(name), "x-folder": encodeURIComponent(folder) },
    });
  }

  if (folder && browserFolder) {
    const dot = name.lastIndexOf(".");
    let candidate = name;
    for (let n = 1; await exists(browserFolder, candidate); n++) {
      candidate = `${name.slice(0, dot)} (${n})${name.slice(dot)}`;
    }
    const writable = await (await browserFolder.getFileHandle(candidate, { create: true })).createWritable();
    await writable.write(blob);
    await writable.close();
    return `${browserFolder.name}/${candidate}`;
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return name;
}

/** Opens the system folder dialog. Returns null if the user cancels. */
export async function chooseFolder(): Promise<string | null> {
  if (isDesktop) return open({ directory: true, title: "Save converted files to" });
  if (!pickDirectory) return null;
  try {
    browserFolder = await pickDirectory({ mode: "readwrite" });
    return browserFolder.name;
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") return null;
    throw e;
  }
}

export async function showInFolder(path: string): Promise<void> {
  if (isDesktop) await revealItemInDir(path);
}
