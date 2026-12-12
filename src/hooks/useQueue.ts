import { useRef, useState } from "react";
import { convertFile } from "../lib/converter";
import { extensionOf, targetsFor } from "../lib/formats";
import { saveFile } from "../lib/platform";
import type { FileItem, HistoryEntry } from "../lib/types";
import { uid } from "../lib/utils";

export function useQueue(folder: string, onFinished: (entry: HistoryEntry) => void) {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [running, setRunning] = useState(false);
  const stopRef = useRef(false);

  const update = (id: string, patch: Partial<FileItem>) =>
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));

  const add = (incoming: File[]) =>
    setFiles((prev) => [
      ...prev,
      ...incoming.map((file): FileItem => {
        const source = extensionOf(file.name);
        return { id: uid(), file, source, target: targetsFor(source)[0] ?? null, status: "idle" };
      }),
    ]);

  const remove = (id: string) => setFiles((prev) => prev.filter((f) => f.id !== id));
  const clear = () => setFiles([]);
  const setTarget = (id: string, target: string) =>
    update(id, { target, status: "idle", error: undefined, savedPath: undefined });

  const pending = files.filter((f) => f.target && (f.status === "idle" || f.status === "error"));

  const convertAll = async () => {
    stopRef.current = false;
    setRunning(true);
    for (const item of pending) {
      if (stopRef.current) break;
      const target = item.target!;
      const base = { id: uid(), name: item.file.name, source: item.source, target };
      update(item.id, { status: "converting", error: undefined });
      try {
        const blob = await convertFile(item.file, target);
        const name = `${item.file.name.replace(/\.[^.]+$/, "")}.${target}`;
        const savedPath = await saveFile(name, blob, folder);
        update(item.id, { status: "done", savedPath });
        onFinished({ ...base, status: "done", savedPath, finishedAt: Date.now() });
      } catch (e) {
        const error = e instanceof Error ? e.message : String(e);
        update(item.id, { status: "error", error });
        onFinished({ ...base, status: "error", finishedAt: Date.now() });
      }
    }
    setRunning(false);
  };

  const stop = () => {
    stopRef.current = true;
  };

  return { files, running, pending: pending.length, add, remove, clear, setTarget, convertAll, stop };
}

export type Queue = ReturnType<typeof useQueue>;
