import { ZodError } from "zod";
import { SECTION_KEYS, type SectionKey } from "@/lib/content/schema";
import { isAdmin } from "@/lib/server/admin-auth";
import { getFreshContent, getPayment, isCustomised, resetSection, saveSection } from "@/lib/server/content-store";

export const dynamic = "force-dynamic";

const isKey = (value: unknown): value is SectionKey => SECTION_KEYS.includes(value as SectionKey);

/** Everything the admin can edit, plus which sections have been customised. */
export async function GET(request: Request) {
  if (!isAdmin(request)) return Response.json({ error: "Not signed in" }, { status: 401 });
  const [content, payment, customised] = await Promise.all([getFreshContent(), getPayment(), isCustomised()]);
  return Response.json({ content, payment, customised });
}

/** Saves one section, replacing its previous value. */
export async function PUT(request: Request) {
  if (!isAdmin(request)) return Response.json({ error: "Not signed in" }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { key?: unknown; value?: unknown } | null;
  if (!body || !isKey(body.key)) return Response.json({ error: "Unknown section" }, { status: 400 });
  try {
    const saved = await saveSection(body.key, body.value);
    return Response.json({ ok: true, value: saved });
  } catch (error) {
    if (error instanceof ZodError) {
      const issue = error.issues[0];
      const where = issue.path.length ? ` (${issue.path.join(" → ")})` : "";
      return Response.json({ error: `${issue.message}${where}` }, { status: 400 });
    }
    console.error("content save failed", error);
    return Response.json({ error: "Could not save. Please try again." }, { status: 500 });
  }
}

/** Puts a section back to the built-in default. */
export async function DELETE(request: Request) {
  if (!isAdmin(request)) return Response.json({ error: "Not signed in" }, { status: 401 });
  const key = new URL(request.url).searchParams.get("key");
  if (!isKey(key)) return Response.json({ error: "Unknown section" }, { status: 400 });
  await resetSection(key);
  return Response.json({ ok: true });
}
