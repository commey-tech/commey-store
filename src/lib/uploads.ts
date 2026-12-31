import "server-only";
import path from "node:path";

export const uploadsDir = () => path.resolve(/* turbopackIgnore: true */ process.env.UPLOADS_DIR || "data/uploads");
export const MIME: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif" };

/** Identifies an image from its bytes; the browser-supplied type is not trusted. SVG is refused on purpose. */
export function sniffImage(b: Buffer): string | null {
  if (b.length < 16) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "webp";
  if (b.toString("latin1", 4, 8) === "ftyp" && /avi[fs]/.test(b.toString("latin1", 8, 16))) return "avif";
  return null;
}
