import QRCode from "qrcode";
import { MIME } from "./formats";

export type QrFormat = "png" | "jpg" | "webp";


export async function drawQrCode(text: string): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  try {
    await QRCode.toCanvas(canvas, text, { errorCorrectionLevel: "M", margin: 4, width: 1024 });
  } catch (e) {
    if (e instanceof Error && e.message.includes("too big")) {
      throw new Error("This text is too long for one QR code. Shorten it and try again.");
    }
    throw e;
  }
  return canvas;
}

export async function qrBlob(text: string, format: QrFormat): Promise<Blob> {
  const canvas = await drawQrCode(text);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, MIME[format], 1));
  if (!blob) throw new Error("Could not create the QR code.");
  return blob;
}
