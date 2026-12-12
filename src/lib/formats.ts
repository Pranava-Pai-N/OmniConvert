export type Family = "image" | "data" | "text" | "other";

/** Every conversion that really works. A target is only offered if it is listed here. */
const CONVERSIONS: Record<string, { family: Family; targets: string[] }> = {
  png: { family: "image", targets: ["jpg", "webp"] },
  jpg: { family: "image", targets: ["png", "webp"] },
  jpeg: { family: "image", targets: ["png", "webp"] },
  webp: { family: "image", targets: ["png", "jpg"] },
  gif: { family: "image", targets: ["png", "jpg", "webp"] },
  bmp: { family: "image", targets: ["png", "jpg", "webp"] },
  avif: { family: "image", targets: ["png", "jpg", "webp"] },
  ico: { family: "image", targets: ["png", "jpg", "webp"] },
  csv: { family: "data", targets: ["json"] },
  json: { family: "data", targets: ["csv"] },
  md: { family: "text", targets: ["html", "txt"] },
  html: { family: "text", targets: ["txt"] },
  txt: { family: "text", targets: ["md"] },
};

export const MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  csv: "text/csv",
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
