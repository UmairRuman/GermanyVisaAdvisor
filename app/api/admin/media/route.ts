import { isAdmin } from "@/lib/server/admin-auth";
import { saveMedia } from "@/lib/server/content-store";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);

// The admin page resizes the picture first, then sends the raw bytes here.
export async function POST(request: Request) {
  if (!isAdmin(request)) return Response.json({ error: "Not signed in" }, { status: 401 });
  const type = request.headers.get("content-type")?.split(";")[0] ?? "";
  if (!ALLOWED.has(type)) return Response.json({ error: "Use a JPG, PNG or WebP image." }, { status: 400 });
  const bytes = Buffer.from(await request.arrayBuffer());
  if (bytes.length === 0) return Response.json({ error: "Empty file." }, { status: 400 });
  try {
    const id = await saveMedia(bytes, type);
    return Response.json({ url: `/api/media/${id}` });
  } catch {
    return Response.json({ error: "That image is too large. Try a smaller one." }, { status: 413 });
  }
}
