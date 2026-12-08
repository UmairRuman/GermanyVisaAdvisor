import { randomUUID } from "node:crypto";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { DEFAULT_CONTENT, defaultPayment } from "@/lib/content/defaults";
import {
  SECTION_KEYS,
  SECTION_SCHEMAS,
  type Payment,
  type PublicContent,
  type SectionKey,
} from "@/lib/content/schema";
import { kvGet, kvRemove, kvSet } from "@/lib/server/kv";

// Each editable section is stored as its own JSON value (`content:<key>`). A section with no
// saved value uses the default; a saved value that no longer passes validation is ignored, so
// a bad save can never take the site down.

const contentKey = (key: SectionKey) => `content:${key}`;

async function readSection<K extends SectionKey>(key: K): Promise<unknown | null> {
  const raw = await kvGet(contentKey(key));
  if (!raw) return null;
  try {
    const parsed = SECTION_SCHEMAS[key].safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

async function loadPublic(): Promise<PublicContent> {
  const keys = Object.keys(DEFAULT_CONTENT) as (keyof PublicContent)[];
  const saved = await Promise.all(keys.map((k) => readSection(k)));
  const merged: Record<string, unknown> = {};
  keys.forEach((k, i) => {
    merged[k] = saved[i] ?? DEFAULT_CONTENT[k];
  });
  return merged as PublicContent;
}

/** All public content in one cached read — pages call this, not Redis, on every visit. */
export const getContent = unstable_cache(loadPublic, ["site-content"], { tags: ["content"], revalidate: 300 });

/** Uncached, for the admin page and for server logic that must see the very latest values. */
export const getFreshContent = loadPublic;

export async function getPayment(): Promise<Payment> {
  const saved = (await readSection("payment")) as Payment | null;
  return saved ?? defaultPayment();
}

export async function saveSection(key: SectionKey, value: unknown) {
  const data = SECTION_SCHEMAS[key].parse(value);
  await kvSet(contentKey(key), JSON.stringify(data), null);
  refreshSite();
  return data;
}

export async function resetSection(key: SectionKey) {
  await kvRemove(contentKey(key));
  refreshSite();
}

export async function isCustomised(): Promise<Record<SectionKey, boolean>> {
  const flags = await Promise.all(SECTION_KEYS.map(async (k) => (await kvGet(contentKey(k))) !== null));
  return Object.fromEntries(SECTION_KEYS.map((k, i) => [k, flags[i]])) as Record<SectionKey, boolean>;
}

/** Make every page pick up the change straight away. */
function refreshSite() {
  revalidateTag("content", { expire: 0 });
  revalidatePath("/", "layout");
}

// ---- Uploaded images ------------------------------------------------------------------
// Images are resized in the admin page (max ~1400px, JPEG) before upload and stored in Redis,
// then served from /api/media/<id>. Ids are random, so responses can be cached forever.

const MAX_MEDIA_BYTES = 700_000;

export async function saveMedia(bytes: Buffer, contentType: string): Promise<string> {
  if (bytes.length > MAX_MEDIA_BYTES) throw new Error("Image is too large");
  const id = randomUUID().replace(/-/g, "").slice(0, 16);
  await kvSet(`media:${id}`, JSON.stringify({ type: contentType, data: bytes.toString("base64") }), null);
  return id;
}

export async function getMedia(id: string): Promise<{ type: string; bytes: Buffer } | null> {
  const raw = await kvGet(`media:${id}`);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { type: string; data: string };
    return { type: parsed.type, bytes: Buffer.from(parsed.data, "base64") };
  } catch {
    return null;
  }
}
