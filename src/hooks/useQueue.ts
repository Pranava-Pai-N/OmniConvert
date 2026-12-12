import { useRef, useState } from "react";
import { convertFile, DEFAULT_IMAGE_OPTIONS, type ImageOptions } from "../lib/converter";
import { extensionOf, familyOf, targetsFor } from "../lib/formats";
import { saveFile } from "../lib/platform";
import type { FileItem, HistoryEntry } from "../lib/types";
import { uid } from "../lib/utils";
import { useStored } from "./useStored";

export function useQueue(folder: string, onFinished: (entry: HistoryEntry) => void) {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [running, setRunning] = useState<boolean>(false);
  const stopRef = useRef<boolean>(false);
  const [image, setImage] = useStored<ImageOptions>("omniconvert.image", DEFAULT_IMAGE_OPTIONS);

  const update = (id: string, patch: Partial<FileItem>) =>
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));

  const add = (incoming: File[], preferred?: string) =>
    setFiles((prev) => [
      ...prev,
      ...incoming.map((file): FileItem => {
        const source = extensionOf(file.name);
        const targets = targetsFor(source);
        const target = preferred && targets.includes(preferred) ? preferred : (targets[0] ?? null);
        return { id: uid(), file, source, target, status: "idle" };
      }),
    ]);

  const remove = (id: string) => setFiles((prev) => prev.filter((f) => f.id !== id));
  const clear = () => setFiles([]);
  const setTarget = (id: string, target: string) =>
    update(id, { target, status: "idle", error: undefined, savedPath: undefined });

  const reset = { status: "idle", error: undefined, savedPath: undefined } as const;

  const setAll = (target: string) =>
    setFiles((prev) =>
      prev.map((f) => (f.target !== target && targetsFor(f.source).includes(target) ? { ...f, ...reset, target } : f)),
    );

  /** Changing a setting makes finished images convertible again. */
  const setImageOptions = (patch: Partial<ImageOptions>) => {
    setImage((prev) => ({ ...prev, ...patch }));
    setFiles((prev) => prev.map((f) => (f.status === "done" && familyOf(f.source) === "image" ? { ...f, ...reset } : f)));
  };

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
        const blob = await convertFile(item.file, target, image);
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

  return { files, image, setAll, setImageOptions, running, pending: pending.length, add, remove, clear, setTarget, convertAll, stop };
}

export type Queue = ReturnType<typeof useQueue>;
