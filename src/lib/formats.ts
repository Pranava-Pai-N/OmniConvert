export type Family = "image" | "data" | "text" | "other";

export const IMAGE_OUTPUTS = ["png", "jpg", "webp", "bmp", "ico"];

function image(from: string): { family: Family; targets: string[] } {
  return { family: "image", targets: IMAGE_OUTPUTS.filter((to) => to !== from) };
}

const CONVERSIONS: Record<string, { family: Family; targets: string[] }> = {
  png: image("png"),
  jpg: image("jpg"),
  jpeg: image("jpg"),
  webp: image("webp"),
  gif: image("gif"),
  bmp: image("bmp"),
  avif: image("avif"),
  ico: image("ico"),
  csv: { family: "data", targets: ["json", "tsv"] },
  json: { family: "data", targets: ["csv", "tsv"] },
  tsv: { family: "data", targets: ["csv", "json"] },
  md: { family: "text", targets: ["html", "txt"] },
  html: { family: "text", targets: ["md", "txt"] },
  txt: { family: "text", targets: ["md", "html"] },
};

export const MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  bmp: "image/bmp",
  ico: "image/x-icon",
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
