export type Family = "image" | "data" | "text" | "other";

const CONVERSIONS: Record<string, { family: Family; targets: string[] }> = {
  png: { family: "image", targets: ["jpg", "webp"] },
  jpg: { family: "image", targets: ["png", "webp"] },
  jpeg: { family: "image", targets: ["png", "webp"] },
  webp: { family: "image", targets: ["png", "jpg"] },
  gif: { family: "image", targets: ["png", "jpg", "webp"] },
  bmp: { family: "image", targets: ["png", "jpg", "webp"] },
  avif: { family: "image", targets: ["png", "jpg", "webp"] },
  ico: { family: "image", targets: ["png", "jpg", "webp"] },
  csv: { family: "data", targets: ["json", "tsv"] },
  json: { family: "data", targets: ["csv", "tsv"] },
  tsv: { family: "data", targets: ["csv", "json"] },
  md: { family: "text", targets: ["html", "txt"] },
  html: { family: "text", targets: ["txt"] },
  txt: { family: "text", targets: ["md"] },
};

export const MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  csv: "text/csv",
  tsv: "text/tab-separated-values",
  json: "application/json",
  md: "text/markdown",
  html: "text/html",
  txt: "text/plain",
};

export function extensionOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot < 0 ? "" : name.slice(dot + 1).toLowerCase();
}

export function targetsFor(source: string): string[] {
  return CONVERSIONS[source]?.targets ?? [];
}

export function familyOf(ext: string): Family {
  return CONVERSIONS[ext]?.family ?? "other";
}

export interface Tool {
  from: string;
  to: string;
  accept?: string;
}

function toolsIn(family: Family): Tool[] {
  return Object.entries(CONVERSIONS)
    .filter(([from, c]) => c.family === family && from !== "jpeg")
    .flatMap(([from, c]) =>
      c.targets.map((to) => ({ from, to, accept: from === "jpg" ? ".jpg,.jpeg" : `.${from}` })),
    );
}

const planned = (...pairs: [string, string][]): Tool[] => pairs.map(([from, to]) => ({ from, to }));

export const SECTIONS: { id: string; title: string; tools: Tool[] }[] = [
  { id: "image", title: "Image", tools: toolsIn("image") },
  { id: "data", title: "Data", tools: toolsIn("data") },
  { id: "text", title: "Text", tools: toolsIn("text") },
  {
    id: "pdf",
    title: "PDF",
    tools: planned(["pdf", "docx"], ["docx", "pdf"], ["jpg", "pdf"], ["pdf", "jpg"], ["pdf", "txt"]),
  },
  {
    id: "media",
    title: "Audio and video",
    tools: planned(["mp4", "mp3"], ["mov", "mp4"], ["mkv", "mp4"], ["wav", "mp3"]),
  },
];
