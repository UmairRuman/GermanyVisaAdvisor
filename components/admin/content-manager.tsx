"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ImagePlus,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { timeLabel } from "@/lib/booking";
import { ICON_NAMES } from "@/lib/content/icons";
import { ALL_TIMES, type SectionKey } from "@/lib/content/schema";

// ---- Field definitions ----------------------------------------------------------------

type Opt = string | { value: string; label: string };
type Field = {
  key: string;
  label: string;
  type: "text" | "textarea" | "number" | "number?" | "select" | "multi" | "tags" | "image";
  options?: Opt[];
  placeholder?: string;
  hint?: string;
  wide?: boolean;
  maxDim?: number;
};
type Item = Record<string, unknown>;

type Section =
  | {
      key: SectionKey;
      kind: "list";
      label: string;
      description: string;
      fields: Field[];
      blank: Item;
      title: (item: Item) => string;
    }
  | { key: SectionKey; kind: "object"; label: string; description: string; fields: Field[] };

const TIME_OPTIONS: Opt[] = ALL_TIMES.map((t) => ({ value: t, label: timeLabel(t) }));

export const CONTENT_SECTIONS: Section[] = [
  {
    key: "reviews",
    kind: "list",
    label: "Reviews",
    description: "Student reviews shown on the home page and the Success Stories page. Only publish reviews students agreed to.",
    blank: { name: "", quote: "", city: "", program: "", university: "", intake: "", tags: [] },
    title: (i) => String(i.name || "New review"),
    fields: [
      { key: "name", label: "Student name", type: "text" },
      { key: "quote", label: "Review", type: "textarea", wide: true },
      { key: "city", label: "City (optional)", type: "text" },
      { key: "program", label: "Program (optional)", type: "text" },
      { key: "university", label: "University (optional)", type: "text" },
      { key: "intake", label: "Intake (optional)", type: "text", placeholder: "Winter 2026" },
      { key: "tags", label: "Filter tags (optional)", type: "tags", placeholder: "Bachelor, Master, Admission Letter", hint: "Comma separated. Adds filter buttons on the Success Stories page.", wide: true },
    ],
  },
  {
    key: "proof",
    kind: "list",
    label: "Visa photos",
    description: "Photos on the Success Stories visa wall. Blur names, passport and visa numbers before uploading.",
    blank: { src: "", alt: "German student visa", caption: "German student visa", tags: [] },
    title: (i) => String(i.caption || "New photo"),
    fields: [
      { key: "src", label: "Photo", type: "image", wide: true, maxDim: 1600 },
      { key: "caption", label: "Caption", type: "text" },
      { key: "alt", label: "Description for screen readers", type: "text" },
      { key: "tags", label: "Filter tags (optional)", type: "tags", placeholder: "Bachelor, Master", wide: true },
    ],
  },
  {
    key: "stats",
    kind: "object",
    label: "Statistics",
    description: "The counters on the home page, About page and Success Stories page. Leave optional ones empty to hide them.",
    fields: [
      { key: "studentsGuided", label: "Students guided", type: "number" },
      { key: "visasApproved", label: "Visas approved (optional)", type: "number?" },
      { key: "yearsExperience", label: "Years of experience (optional)", type: "number?" },
    ],
  },
  {
    key: "advisor",
    kind: "object",
    label: "Advisor",
    description: "The advisor's name, photo and short bio, shown on the About page and the booking card.",
    fields: [
      { key: "photo", label: "Photo", type: "image", maxDim: 900, wide: true },
      { key: "name", label: "Name", type: "text" },
      { key: "bio", label: "Short bio", type: "textarea", wide: true },
    ],
  },
  {
    key: "universities",
    kind: "list",
    label: "Universities",
    description: "The list on the Universities page. The counts on other pages update automatically.",
    blank: { name: "", city: "", type: "Public", languages: "English / German", intake: "Winter / Summer", degrees: ["Bachelor", "Master"] },
    title: (i) => String(i.name || "New university"),
    fields: [
      { key: "name", label: "University name", type: "text", wide: true },
      { key: "city", label: "City", type: "text" },
      { key: "type", label: "Type", type: "select", options: ["Public", "Private"] },
      { key: "languages", label: "Languages", type: "text" },
      { key: "intake", label: "Intakes", type: "text" },
      { key: "degrees", label: "Degrees offered", type: "multi", options: ["Bachelor", "Master", "PhD"], wide: true },
    ],
  },
  {
    key: "services",
    kind: "list",
    label: "Services",
    description: "The service cards. They appear in three phases on the Services page, in this order.",
    blank: { icon: "GraduationCap", title: "", description: "" },
    title: (i) => String(i.title || "New service"),
    fields: [
      { key: "title", label: "Title", type: "text" },
      { key: "icon", label: "Icon", type: "select", options: [...ICON_NAMES] },
      { key: "description", label: "Description", type: "textarea", wide: true },
    ],
  },
  {
    key: "faqs",
    kind: "list",
    label: "FAQs",
    description: "Questions on the Resources page (also used for search-engine rich results).",
    blank: { question: "", answer: "" },
    title: (i) => String(i.question || "New question"),
    fields: [
      { key: "question", label: "Question", type: "text", wide: true },
      { key: "answer", label: "Answer", type: "textarea", wide: true },
    ],
  },
];

export const SETTINGS_SECTIONS: Section[] = [
  {
    key: "settings",
    kind: "object",
    label: "Session & contact",
    description: "The counselling fee, the hourly times students can pick (Pakistan time) and the public contact email.",
    fields: [
      { key: "feeEur", label: "Session fee (EUR)", type: "number" },
      { key: "pkrPerEur", label: "PKR per 1 EUR (for the PKR estimate)", type: "number" },
      { key: "contactEmail", label: "Public contact email", type: "text", wide: true },
      { key: "times", label: "Available times (Pakistan time)", type: "multi", options: TIME_OPTIONS, wide: true, hint: "Each ticked time is offered every bookable day." },
    ],
  },
  {
    key: "payment",
    kind: "object",
    label: "Bank details & notifications",
    description: "Shown to students in the payment email. Never visible on the website. Fill in only what applies.",
    fields: [
      { key: "bankName", label: "Bank", type: "text" },
      { key: "accountTitle", label: "Account title", type: "text" },
      { key: "accountNumber", label: "Account number", type: "text" },
      { key: "iban", label: "IBAN", type: "text" },
      { key: "branch", label: "Branch (optional)", type: "text" },
      { key: "wallet", label: "JazzCash / Easypaisa (optional)", type: "text" },
      { key: "advisorEmail", label: "Send new-booking notices to", type: "text", placeholder: "Leave empty to use the contact email", wide: true },
    ],
  },
];

// ---- Helpers --------------------------------------------------------------------------

const inputClass =
  "w-full rounded-xl border border-line bg-paper px-4 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-muted/60 focus:border-ink";

const optValue = (o: Opt) => (typeof o === "string" ? o : o.value);
const optLabel = (o: Opt) => (typeof o === "string" ? o : o.label);

/** Trims text and drops empty entries from lists of strings before saving. */
function clean(value: unknown): unknown {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) {
    const mapped = value.map(clean);
    return mapped.every((v) => typeof v === "string") ? (mapped as string[]).filter(Boolean) : mapped;
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, clean(v)]));
  }
  return value;
}

/** Shrinks a photo in the browser so uploads stay small (JPEG, longest side `maxDim`). */
async function resizeImage(file: File, maxDim: number): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  let scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  for (let attempt = 0; attempt < 5; attempt++) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
    if (blob && blob.size <= 600_000) return blob;
    scale *= 0.8;
  }
  throw new Error("Could not make that image small enough.");
}

function ImageField({ value, maxDim, onChange }: { value: string; maxDim: number; onChange: (url: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const blob = await resizeImage(file, maxDim);
      const response = await fetch("/api/admin/media", { method: "POST", headers: { "Content-Type": blob.type }, body: blob });
      const data = (await response.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!response.ok || !data.url) throw new Error(data.error ?? "Upload failed.");
      onChange(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    }
    setBusy(false);
    if (input.current) input.current.value = "";
  }

  return (
    <div className="flex items-center gap-4">
      <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-paper">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <ImagePlus size={22} className="text-ink-muted/60" />
        )}
      </div>
      <div className="min-w-0">
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => void pick(e.target.files?.[0])} />
        <button
          type="button"
          disabled={busy}
          onClick={() => input.current?.click()}
          className="rounded-full border border-line px-4 py-2 text-xs font-bold text-ink transition-colors hover:border-ink disabled:opacity-50"
        >
          {busy ? "Uploading…" : value ? "Change photo" : "Choose photo"}
        </button>
        <p className="mt-1.5 text-[11px] text-ink-muted">JPG, PNG or WebP. It is resized automatically.</p>
        {error && <p className="mt-1 text-xs font-semibold text-brick">{error}</p>}
      </div>
    </div>
  );
}

function FieldInput({ field, value, onChange }: { field: Field; value: unknown; onChange: (v: unknown) => void }) {
  switch (field.type) {
    case "textarea":
      return <textarea rows={4} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} className={inputClass} />;
    case "number":
    case "number?":
      return (
        <input
          type="number"
          inputMode="numeric"
          min={0}
          value={value === null || value === undefined ? "" : String(value)}
          onChange={(e) => onChange(e.target.value === "" ? (field.type === "number?" ? null : 0) : Number(e.target.value))}
          className={inputClass}
        />
      );
    case "select":
      return (
        <select value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} className={inputClass}>
          {(field.options ?? []).map((o) => (
            <option key={optValue(o)} value={optValue(o)}>
              {optLabel(o)}
            </option>
          ))}
        </select>
      );
    case "multi": {
      const selected = new Set((value as string[] | undefined) ?? []);
      return (
        <div className="flex flex-wrap gap-2">
          {(field.options ?? []).map((o) => {
            const on = selected.has(optValue(o));
            return (
              <button
                key={optValue(o)}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  const next = new Set(selected);
                  if (on) next.delete(optValue(o));
                  else next.add(optValue(o));
                  onChange((field.options ?? []).map(optValue).filter((v) => next.has(v)));
                }}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors",
                  on ? "border-brick bg-brick text-paper" : "border-line bg-paper text-ink hover:border-ink",
                )}
              >
                {optLabel(o)}
              </button>
            );
          })}
        </div>
      );
    }
    case "tags":
      return (
        <input
          value={((value as string[] | undefined) ?? []).join(", ")}
          onChange={(e) => onChange(e.target.value.split(","))}
          placeholder={field.placeholder}
          className={inputClass}
        />
      );
    case "image":
      return <ImageField value={String(value ?? "")} maxDim={field.maxDim ?? 1400} onChange={onChange} />;
    default:
      return <input value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} className={inputClass} />;
  }
}

function Fields({ fields, item, onChange }: { fields: Field[]; item: Item; onChange: (key: string, value: unknown) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((field) => (
        <label key={field.key} className={cn("block min-w-0", (field.wide || field.type === "textarea" || field.type === "image") && "sm:col-span-2")}>
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-ink-muted">{field.label}</span>
          <FieldInput field={field} value={item[field.key]} onChange={(v) => onChange(field.key, v)} />
          {field.hint && <span className="mt-1 block text-[11px] text-ink-muted">{field.hint}</span>}
        </label>
      ))}
    </div>
  );
}

// ---- One section editor -----------------------------------------------------------------

function SectionEditor({
  section,
  saved,
  customised,
  onSaved,
}: {
  section: Section;
  saved: unknown;
  customised: boolean;
  onSaved: () => Promise<void>;
}) {
  const [draft, setDraft] = useState<unknown>(saved);
  const [open, setOpen] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const baseline = JSON.stringify(saved);
  const dirty = JSON.stringify(draft) !== baseline;

  // Reload the draft when the saved value changes (after a save or a reset).
  const lastBaseline = useRef(baseline);
  useEffect(() => {
    if (lastBaseline.current !== baseline) {
      lastBaseline.current = baseline;
      setDraft(saved);
    }
  }, [baseline, saved]);

  async function save() {
    setBusy(true);
    setMessage(null);
    const response = await fetch("/api/admin/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: section.key, value: clean(draft) }),
    }).catch(() => null);
    const data = (await response?.json().catch(() => ({}))) as { error?: string } | undefined;
    if (response?.ok) {
      setMessage({ kind: "ok", text: "Saved. The website is updated." });
      await onSaved();
    } else {
      setMessage({ kind: "error", text: data?.error ?? "Could not save." });
    }
    setBusy(false);
  }

  async function reset() {
    if (!window.confirm("Put this section back to the original content? Your changes to it will be lost.")) return;
    setBusy(true);
    await fetch(`/api/admin/content?key=${section.key}`, { method: "DELETE" });
    setMessage({ kind: "ok", text: "Restored to the original content." });
    await onSaved();
    setBusy(false);
  }

  const items = section.kind === "list" ? ((draft as Item[]) ?? []) : [];
  const setItems = (next: Item[]) => setDraft(next);

  return (
    <div>
      <p className="text-sm text-ink-muted">{section.description}</p>

      {section.kind === "object" ? (
        <div className="mt-5 rounded-2xl border border-line bg-paper-raised p-5">
          <Fields
            fields={section.fields}
            item={draft as Item}
            onChange={(k, v) => setDraft({ ...(draft as Item), [k]: v })}
          />
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {items.length === 0 && <p className="rounded-2xl border border-dashed border-line px-5 py-8 text-center text-sm text-ink-muted">Nothing here yet. Add the first one.</p>}
          {items.map((item, index) => {
            const isOpen = open === index;
            return (
              <div key={index} className="rounded-2xl border border-line bg-paper-raised">
                <div className="flex items-center gap-2 p-3">
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-1.5 text-left"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink/[0.06] text-xs font-bold text-ink-muted">{index + 1}</span>
                    <span className="truncate text-sm font-semibold text-ink">{section.title(item)}</span>
                    <ChevronDown size={15} className={cn("ml-auto shrink-0 text-ink-muted transition-transform", isOpen && "rotate-180")} />
                  </button>
                  <div className="flex shrink-0 items-center">
                    <button type="button" disabled={index === 0} onClick={() => { const n = [...items]; [n[index - 1], n[index]] = [n[index], n[index - 1]]; setItems(n); setOpen(index - 1 === open ? open : isOpen ? index - 1 : open); }} aria-label="Move up" className="rounded-full p-2 text-ink-muted hover:bg-ink/[0.06] disabled:opacity-30">
                      <ArrowUp size={15} />
                    </button>
                    <button type="button" disabled={index === items.length - 1} onClick={() => { const n = [...items]; [n[index + 1], n[index]] = [n[index], n[index + 1]]; setItems(n); setOpen(isOpen ? index + 1 : open); }} aria-label="Move down" className="rounded-full p-2 text-ink-muted hover:bg-ink/[0.06] disabled:opacity-30">
                      <ArrowDown size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!window.confirm(`Delete "${section.title(item)}"?`)) return;
                        setItems(items.filter((_, i) => i !== index));
                        setOpen(null);
                      }}
                      aria-label="Delete"
                      className="rounded-full p-2 text-brick hover:bg-brick/10"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                {isOpen && (
                  <div className="border-t border-line p-5">
                    <Fields fields={section.fields} item={item} onChange={(k, v) => setItems(items.map((it, i) => (i === index ? { ...it, [k]: v } : it)))} />
                  </div>
                )}
              </div>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setItems([...items, { ...section.blank }]);
              setOpen(items.length);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-ink/40 px-5 py-2.5 text-xs font-bold text-ink transition-colors hover:border-ink hover:bg-paper-raised"
          >
            <Plus size={14} /> Add new
          </button>
        </div>
      )}

      {message && (
        <p role="status" className={cn("mt-5 flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold", message.kind === "ok" ? "bg-[#1fae54]/10 text-[#157a3b]" : "bg-brick/10 text-brick")}>
          {message.kind === "ok" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />} {message.text}
        </p>
      )}

      <div className="sticky bottom-3 z-10 mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-paper/95 p-3 shadow-[0_14px_30px_-18px_rgba(26,22,19,0.4)] backdrop-blur">
        <button
          type="button"
          onClick={() => void save()}
          disabled={busy || !dirty}
          className="inline-flex items-center gap-2 rounded-full bg-brick px-6 py-2.5 text-sm font-bold text-paper shadow-[0_10px_22px_-10px_rgba(179,36,28,0.6)] transition-colors hover:bg-brick-dark disabled:opacity-50"
        >
          <Save size={15} /> {busy ? "Saving…" : "Save changes"}
        </button>
        {dirty && (
          <button type="button" onClick={() => setDraft(saved)} disabled={busy} className="rounded-full border border-line px-4 py-2.5 text-xs font-bold text-ink hover:border-ink">
            Discard
          </button>
        )}
        <span className="text-xs font-semibold text-ink-muted">{dirty ? "You have unsaved changes" : customised ? "Using your saved content" : "Using the original content"}</span>
        {customised && (
          <button type="button" onClick={() => void reset()} disabled={busy} className="ml-auto inline-flex items-center gap-1.5 text-xs font-bold text-ink-muted hover:text-brick">
            <RotateCcw size={13} /> Restore original
          </button>
        )}
      </div>
    </div>
  );
}

// ---- The manager (sub-tabs over a group of sections) --------------------------------------

type Loaded = { content: Record<string, unknown>; payment: unknown; customised: Record<string, boolean> };

export function ContentManager({ sections }: { sections: Section[] }) {
  const [data, setData] = useState<Loaded | null>(null);
  const [active, setActive] = useState(sections[0].key);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    const response = await fetch("/api/admin/content", { cache: "no-store" }).catch(() => null);
    if (!response?.ok) {
      setFailed(true);
      return;
    }
    setData((await response.json()) as Loaded);
    setFailed(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/content", { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<Loaded>) : Promise.reject(new Error("bad"))))
      .then((d) => {
        if (!cancelled) setData(d);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const section = sections.find((s) => s.key === active) ?? sections[0];
  const valueFor = (key: SectionKey) => (key === "payment" ? data?.payment : data?.content[key]);

  return (
    <div className="mt-6">
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
        {sections.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setActive(s.key)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition-colors",
              active === s.key ? "border-ink bg-ink text-paper" : "border-line bg-paper-raised text-ink hover:border-ink",
            )}
          >
            {s.label}
            {data?.customised[s.key] && <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-gold align-middle" title="Customised" />}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {failed && <p className="rounded-2xl bg-brick/10 px-4 py-3 text-sm font-semibold text-brick">Could not load the content. Refresh the page and try again.</p>}
        {!data && !failed && <p className="text-sm text-ink-muted">Loading…</p>}
        {data && (
          <SectionEditor
            key={section.key}
            section={section}
            saved={valueFor(section.key)}
            customised={Boolean(data.customised[section.key])}
            onSaved={load}
          />
        )}
      </div>
    </div>
  );
}
