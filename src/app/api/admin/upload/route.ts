import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getUser } from "@/lib/auth";
import { sniffImage, uploadsDir } from "@/lib/uploads";

const MAX = 8 * 1024 * 1024;
const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== request.headers.get("host")) return fail("Request refused.", 403);
  if ((await getUser())?.role !== "admin") return fail("Sign in as an administrator.", 401);
  if (Number(request.headers.get("content-length")) > MAX + 10_000) return fail("Images must be under 8 MB.", 413);

  const file = (await request.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return fail("Choose an image to upload.", 400);
  if (file.size > MAX) return fail("Images must be under 8 MB.", 413);
  const bytes = Buffer.from(await file.arrayBuffer());
  const type = sniffImage(bytes);
  if (!type) return fail("Use a JPG, PNG, WebP or AVIF image.", 415);

  const name = `${randomUUID()}.${type}`;
  await mkdir(uploadsDir(), { recursive: true });
  await writeFile(path.join(/* turbopackIgnore: true */ uploadsDir(), name), bytes);
  return Response.json({ url: `/uploads/${name}` });
}
