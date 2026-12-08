import { randomUUID } from "node:crypto";
import { z } from "zod";
import { isBookableDate } from "@/lib/booking";
import { getFreshContent } from "@/lib/server/content-store";
import { cancelBooking, holdSlot, storeIsPersistent, underRateLimit, type Booking } from "@/lib/server/booking-store";
import { mailIsConfigured, paymentDetailsConfigured, sendAdvisorRequest, sendStudentPaymentInstructions } from "@/lib/server/booking-mail";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  phone: z
    .string()
    .trim()
    .min(7)
    .max(25)
    // Pakistani numbers (+92 / 03xx) get a length check; other countries are accepted as-is.
    .refine((v) => {
      const digits = v.replace(/[\s-]/g, "");
      if (/^(\+92|0092|92)/.test(digits)) return /^(\+92|0092|92)3\d{9}$/.test(digits);
      if (/^03/.test(digits)) return /^03\d{9}$/.test(digits);
      return /^\+?\d{7,15}$/.test(digits);
    }, "Invalid phone number"),
  city: z.string().trim().min(2).max(60),
  qualification: z.enum(["Matric", "Intermediate", "Bachelor", "Master", "Other"]),
  score: z.string().trim().min(1).max(30),
  degree: z.enum(["Bachelor", "Master", "PhD"]),
  fieldOfStudy: z.string().trim().min(2).max(80),
  languageTest: z.string().trim().max(60).optional().default(""),
  languageScore: z.string().trim().max(30).optional().default(""),
  intake: z.string().trim().max(30).optional().default(""),
  consent: z.literal(true),
  topic: z.string().trim().max(500).optional().default(""),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:00$/),
  // Honeypot: real visitors never see or fill this field; bots usually do.
  company: z.string().optional(),
});

const fail = (message: string, status: number) => Response.json({ error: message }, { status });

export async function POST(request: Request) {
  // Never take a booking we can't deliver, hold or get paid. The log line says which piece is
  // missing (Vercel -> Logs); the admin page also shows a setup checklist.
  if (process.env.NODE_ENV === "production") {
    const missing = [
      !mailIsConfigured && "email (SMTP_HOST / SMTP_USER / SMTP_PASS)",
      !(await paymentDetailsConfigured()) && "bank details (BANK_*)",
      !storeIsPersistent && "Redis (Upstash)",
    ].filter(Boolean);
    if (missing.length) {
      console.error("[booking] unavailable, missing:", missing.join(", "));
      return fail("Booking is temporarily unavailable. Please email us at info@germanychlo.com.", 503);
    }
  }

  let input: z.infer<typeof schema>;
  try {
    input = schema.parse(await request.json());
  } catch {
    return fail("Please check your details and try again.", 400);
  }

  // Bots get a fake success so they learn nothing.
  if (input.company) return Response.json({ ok: true });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!(await underRateLimit(`booking:${ip}`, 5))) {
    return fail("Too many requests. Please try again in an hour.", 429);
  }

  if (!isBookableDate(input.date)) return fail("That day is not available. Please pick another.", 400);
  const { settings } = await getFreshContent();
  if (!settings.times.includes(input.time)) return fail("That time is not available. Please pick another.", 400);

  const booking: Booking = {
    id: randomUUID(),
    date: input.date,
    time: input.time,
    name: input.name,
    email: input.email,
    phone: input.phone,
    city: input.city,
    qualification: input.qualification,
    score: input.score,
    degree: input.degree,
    fieldOfStudy: input.fieldOfStudy,
    languageTest: input.languageTest,
    languageScore: input.languageScore,
    intake: input.intake,
    topic: input.topic,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  if (!(await holdSlot(booking))) return fail("Sorry, that time was just taken. Please pick another.", 409);

  try {
    // The student gets the bank details first — that is what they must act on within 15 minutes.
    await sendStudentPaymentInstructions(booking);
    // The advisor notice is secondary: a failure here must not undo the booking.
    await sendAdvisorRequest(booking).catch((error) => console.error("advisor email failed", error));
  } catch (error) {
    console.error("student email failed", error);
    await cancelBooking(booking); // release the day so it isn't locked with no request sent
    return fail("We couldn't send your request. Please email us at info@germanychlo.com.", 502);
  }

  return Response.json({ ok: true });
}
