export function encodeIco(images: { size: number; png: Uint8Array<ArrayBuffer> }[]): Blob {
  const header = new DataView(new ArrayBuffer(6 + images.length * 16));
  header.setUint16(2, 1, true); // type: icon
  header.setUint16(4, images.length, true);
  let offset = header.byteLength;
  images.forEach(({ size, png }, i) => {
    const entry = 6 + i * 16;
    header.setUint8(entry, size % 256); 
    header.setUint8(entry + 1, size % 256);
    header.setUint16(entry + 4, 1, true); 
    header.setUint16(entry + 6, 32, true); 
    header.setUint32(entry + 8, png.length, true);
    header.setUint32(entry + 12, offset, true);
    offset += png.length;
  });
  return new Blob([header.buffer, ...images.map((i) => i.png)], { type: "image/x-icon" });
}

export function encodeBmp(width: number, height: number, rgba: Uint8ClampedArray): Blob {
  const rowSize = Math.ceil((width * 3) / 4) * 4; 
  const data = new Uint8Array(54 + rowSize * height);
  const view = new DataView(data.buffer);
  data.set([0x42, 0x4d]); 
  view.setUint32(2, data.length, true);
  view.setUint32(10, 54, true); 
  view.setUint32(14, 40, true); 
  view.setInt32(18, width, true);
  view.setInt32(22, height, true);
  view.setUint16(26, 1, true);
  view.setUint16(28, 24, true);
  view.setUint32(34, rowSize * height, true);
  for (let y = 0; y < height; y++) {
    let out = 54 + (height - 1 - y) * rowSize;
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      data[out++] = rgba[i + 2];
      data[out++] = rgba[i + 1];
      data[out++] = rgba[i];
    }
  }
  return new Blob([data], { type: "image/bmp" });
}
