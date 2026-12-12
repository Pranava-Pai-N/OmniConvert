import { MIME, extensionOf, targetsFor } from "./formats";

async function convertImage(file: File, target: string): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This image is too large to convert.");
  if (target === "jpg") {
    // JPG has no transparency. Without this, transparent areas turn black.
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();
  const mime = MIME[target];
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mime, 0.92));
  // Unsupported output types silently come back as PNG, so check what we got.
  if (!blob || blob.type !== mime) throw new Error(`This system cannot write ${target.toUpperCase()} images.`);
  return blob;
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const input = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (input[i + 1] === '"') { cell += '"'; i++; }
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && input[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  if (cell !== "" || row.length) rows.push([...row, cell]);
  return rows.filter((r) => r.length > 1 || r[0] !== "");
}

function csvToJson(text: string): string {
  const [header, ...rows] = parseCsv(text);
  if (!header) return "[]";
  const data = rows.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ""])));
  return JSON.stringify(data, null, 2);
}

function jsonToCsv(text: string): string {
  const data: unknown = JSON.parse(text);
  const isRecord = (v: unknown) => typeof v === "object" && v !== null && !Array.isArray(v);
  if (!Array.isArray(data) || data.length === 0 || !data.every(isRecord)) {
    throw new Error("This JSON must be a list of objects to become a CSV.");
  }
  const records = data as Record<string, unknown>[];
  const keys = [...new Set(records.flatMap((r) => Object.keys(r)))];
  const escape = (v: unknown) => {
    const s = v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [keys, ...records.map((r) => keys.map((k) => r[k]))].map((row) => row.map(escape).join(",")).join("\n");
}

function markdownToHtml(text: string): string {
  const body = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .split(/\r?\n\s*\r?\n/)
    .map((block) => {
      const inline = block.trim().replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
      const heading = /^(#{1,6}) (.*)$/.exec(inline);
      if (heading) return `<h${heading[1].length}>${heading[2]}</h${heading[1].length}>`;
      return `<p>${inline.replace(/\r?\n/g, "<br>\n")}</p>`;
    })
    .join("\n");
  return `<!DOCTYPE html>\n<html>\n<head><meta charset="utf-8"></head>\n<body>\n${body}\n</body>\n</html>\n`;
}

function htmlToText(text: string): string {
  const doc = new DOMParser().parseFromString(text, "text/html");
  doc.querySelectorAll("script, style").forEach((el) => el.remove());
  return (doc.body.textContent ?? "").replace(/\n\s*\n\s*\n/g, "\n\n").trim();
}

export async function convertFile(file: File, target: string): Promise<Blob> {
  const source = extensionOf(file.name);
  if (!targetsFor(source).includes(target)) {
    throw new Error(`${source.toUpperCase()} to ${target.toUpperCase()} is not supported.`);
  }
  if (["png", "jpg", "webp"].includes(target)) return convertImage(file, target);

  const text = await file.text();
  let out = text;
  if (source === "csv") out = csvToJson(text);
  else if (source === "json") out = jsonToCsv(text);
  else if (source === "html") out = htmlToText(text);
  else if (source === "md" && target === "html") out = markdownToHtml(text);
  return new Blob([out], { type: MIME[target] });
}
