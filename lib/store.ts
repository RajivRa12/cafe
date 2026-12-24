import { get, update } from "idb-keyval";
import { Data, initial } from "./cafe";
const key = "aurelia:demo:v1";
export type Change = (d: Data) => Data;
// Browser demo adapter. Keep mutation checks on the server when moving to a shared API.
export const repository = {
  async load() {
    return (await get<Data>(key)) ?? initial;
  },
  async save(change: Change) {
    await update<Data>(key, (d) => change(d ?? initial));
    return this.load();
  },
};
export async function upload(file: File) {
  if (
    !file.type.match(/^image\/(png|webp|jpeg)$/) ||
    file.size > 6 * 1024 * 1024
  )
    throw Error("Choose a JPG, PNG or WebP up to 6 MB.");
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas"),
      k = Math.min(1, 1400 / Math.max(img.width, img.height));
    canvas.width = Math.max(1, Math.round(img.width * k));
    canvas.height = Math.max(1, Math.round(img.height * k));
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", 0.87);
  } finally {
    URL.revokeObjectURL(url);
  }
}
