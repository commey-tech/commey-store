import { readFile } from "node:fs/promises";
import path from "node:path";
import { MIME, uploadsDir } from "@/lib/uploads";

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const match = /^[\w-]+\.(jpg|png|webp|avif)$/.exec(file);
  if (!match) return new Response("Not found", { status: 404 });
  try {
    const bytes = await readFile(path.join(/* turbopackIgnore: true */ uploadsDir(), file));
    return new Response(new Uint8Array(bytes), {
      headers: { "Content-Type": MIME[match[1]], "Cache-Control": "public, max-age=31536000, immutable" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
