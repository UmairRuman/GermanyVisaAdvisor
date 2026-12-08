import { z } from "zod";
import { BOOKING_TIMES, CONSULTATION_FEE_EUR } from "@/lib/booking";
import { CONTACT_EMAIL } from "@/lib/contact";
import { DEFAULT_PKR_PER_EUR } from "@/lib/data/tools";
import { FAQS } from "@/lib/data/faqs";
import { PROOF } from "@/lib/data/proof";
import { REVIEWS } from "@/lib/data/reviews";
import { SERVICES } from "@/lib/data/services";
import { UNIVERSITIES } from "@/lib/data/universities";
import { STUDENTS_GUIDED, VISAS_APPROVED, YEARS_EXPERIENCE } from "@/lib/site";
import {
  SECTION_SCHEMAS,
  type Payment,
  type PublicContent,
} from "@/lib/content/schema";

// What the site shows until the admin saves something different. These come from the data
// files in lib/data, run through the same validation as admin edits.
export const DEFAULT_CONTENT: PublicContent = {
  reviews: z.array(SECTION_SCHEMAS.reviews.element).parse(REVIEWS),
  proof: z.array(SECTION_SCHEMAS.proof.element).parse(PROOF),
  stats: { studentsGuided: STUDENTS_GUIDED, visasApproved: VISAS_APPROVED, yearsExperience: YEARS_EXPERIENCE },
  advisor: {
    name: "Mr. Shahid Ali",
    bio: "Guides students from Pakistan through university selection, applications and the visa process, and shares free step-by-step guides on YouTube and our WhatsApp channel so every student can learn before they spend a rupee.",
    photo: "/advisor.jpg",
  },
  universities: UNIVERSITIES,
  services: SERVICES,
  faqs: FAQS,
  settings: {
    feeEur: CONSULTATION_FEE_EUR,
    pkrPerEur: DEFAULT_PKR_PER_EUR,
    contactEmail: CONTACT_EMAIL,
    times: [...BOOKING_TIMES],
  },
};

/** Payment details fall back to the BANK_* environment variables set in Vercel. */
export function defaultPayment(): Payment {
  return {
    bankName: process.env.BANK_NAME ?? "",
    accountTitle: process.env.BANK_ACCOUNT_TITLE ?? "",
    accountNumber: process.env.BANK_ACCOUNT_NUMBER ?? "",
    iban: process.env.BANK_IBAN ?? "",
    branch: process.env.BANK_BRANCH ?? "",
    wallet: process.env.WALLET_NUMBER ?? "",
    advisorEmail: process.env.ADVISOR_EMAIL ?? "",
  };
}
