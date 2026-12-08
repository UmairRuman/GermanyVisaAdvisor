import { z } from "zod";
import { ICON_NAMES } from "@/lib/content/icons";

// What the admin can edit, and the rules each piece must follow. These schemas validate every
// save on the server; the same shapes are the types the pages render.

const text = (min: number, max: number) => z.string().trim().min(min).max(max);
const optionalText = (max: number) => z.string().trim().max(max).optional().default("");

export const reviewSchema = z.object({
  name: text(2, 80),
  quote: text(10, 1500),
  city: optionalText(60),
  program: optionalText(80),
  university: optionalText(80),
  intake: optionalText(40),
  tags: z.array(text(1, 30)).max(6).optional().default([]),
});

export const proofSchema = z.object({
  src: z
    .string()
    .trim()
    .min(1)
    .max(300)
    .refine((v) => v.startsWith("/") || v.startsWith("https://"), "Use an uploaded image"),
  alt: text(1, 160),
  caption: text(1, 120),
  tags: z.array(text(1, 30)).max(6).optional().default([]),
});

const count = z.number().int().min(0).max(100_000_000);
export const statsSchema = z.object({
  studentsGuided: count,
  visasApproved: count.nullable(),
  yearsExperience: z.number().int().min(0).max(100).nullable(),
});

export const advisorSchema = z.object({
  name: text(2, 80),
  bio: text(10, 800),
  photo: z
    .string()
    .trim()
    .min(1)
    .max(300)
    .refine((v) => v.startsWith("/"), "Use an uploaded image"),
});

export const universitySchema = z.object({
  name: text(2, 120),
  city: text(2, 60),
  type: z.enum(["Public", "Private"]),
  languages: text(2, 60),
  intake: text(2, 60),
  degrees: z.array(z.enum(["Bachelor", "Master", "PhD"])).min(1),
});

export const serviceSchema = z.object({
  icon: z.enum(ICON_NAMES),
  title: text(2, 80),
  description: text(5, 300),
});

export const faqSchema = z.object({
  question: text(5, 200),
  answer: text(5, 1500),
});

/** Hourly slot times offered in the booking form (Pakistan time), "00:00" to "23:00". */
export const ALL_TIMES = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, "0")}:00`);

export const settingsSchema = z.object({
  feeEur: z.number().int().min(1).max(10_000),
  pkrPerEur: z.number().min(1).max(10_000),
  contactEmail: z.string().trim().email().max(120),
  times: z
    .array(z.enum(ALL_TIMES as [string, ...string[]]))
    .min(1, "Pick at least one time")
    .transform((list) => [...new Set(list)].sort()),
});

/** Private: never sent to the browser, only used in emails and the admin page. */
export const paymentSchema = z.object({
  bankName: optionalText(80),
  accountTitle: optionalText(80),
  accountNumber: optionalText(40),
  iban: optionalText(40),
  branch: optionalText(80),
  wallet: optionalText(40),
  advisorEmail: z.union([z.literal(""), z.string().trim().email().max(120)]).optional().default(""),
});

export const SECTION_SCHEMAS = {
  reviews: z.array(reviewSchema).max(200),
  proof: z.array(proofSchema).max(60),
  stats: statsSchema,
  advisor: advisorSchema,
  universities: z.array(universitySchema).max(500),
  services: z.array(serviceSchema).min(1).max(30),
  faqs: z.array(faqSchema).max(100),
  settings: settingsSchema,
  payment: paymentSchema,
} as const;

export type SectionKey = keyof typeof SECTION_SCHEMAS;
export const SECTION_KEYS = Object.keys(SECTION_SCHEMAS) as SectionKey[];

export type Review = z.infer<typeof reviewSchema>;
export type ProofItem = z.infer<typeof proofSchema>;
export type Stats = z.infer<typeof statsSchema>;
export type Advisor = z.infer<typeof advisorSchema>;
export type University = z.infer<typeof universitySchema>;
export type Service = z.infer<typeof serviceSchema>;
export type Faq = z.infer<typeof faqSchema>;
export type Settings = z.infer<typeof settingsSchema>;
export type Payment = z.infer<typeof paymentSchema>;

/** The parts of the site's content that are safe to send to any visitor. */
export type PublicContent = {
  reviews: Review[];
  proof: ProofItem[];
  stats: Stats;
  advisor: Advisor;
  universities: University[];
  services: Service[];
  faqs: Faq[];
  settings: Settings;
};
