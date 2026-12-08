"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { SuccessBurst } from "@/components/ui/success-burst";
import { ArrowRight, Lock, Mail, CalendarCheck, type LucideIcon } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { Field, fieldInputClass } from "@/components/ui/field";
import { Button, LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BOOKING_PATH } from "@/lib/contact";
import { useMailLink, useSite } from "@/components/site-provider";
import { SocialIconRow } from "@/components/social-links";

const schema = z.object({
  name: z.string().min(2, "Enter your full name"),
  phone: z.string().min(7, "Enter a valid phone number"),
  qualification: z.string().min(2, "Required"),
  fieldOfStudy: z.string().min(2, "Required"),
  score: z.string().min(1, "Required"),
  degree: z.enum(["Bachelor", "Master", "PhD"]),
  languageTest: z.string().min(1),
  languageScore: z.string().optional(),
  message: z.string().optional(),
});

const LANGUAGE_TESTS = [
  "Not taken yet",
  "IELTS",
  "TOEFL",
  "PTE",
  "Duolingo English Test",
  "German (Goethe / telc / TestDaF)",
];

type FormValues = z.infer<typeof schema>;

type ContactCard = {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: { label: string; href: string };
};

export function ContactSection() {
  const buildMailLink = useMailLink();
  const { contactEmail } = useSite();
  const CONTACT_CARDS: ContactCard[] = [
    {
      icon: CalendarCheck,
      title: "Book Appointment",
      description: "A paid one-to-one session with an advisor.",
      action: { label: "Book Appointment", href: BOOKING_PATH },
    },
    { icon: Mail, title: "Email", description: contactEmail },
  ];
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { degree: "Master", languageTest: LANGUAGE_TESTS[0] },
  });

  function onSubmit(data: FormValues) {
    const message = [
      "Hi GermanyChalo! I'd like to talk about my Germany plan.",
      "",
      `Name: ${data.name}`,
      `Qualification: ${data.qualification}`,
      `Field of Study: ${data.fieldOfStudy}`,
      `CGPA / Percentage: ${data.score}`,
      `Desired Degree: ${data.degree}`,
      `Language Test: ${data.languageTest}${data.languageScore ? ` — ${data.languageScore}` : ""}`,
      `Phone: ${data.phone}`,
      data.message ? `Message: ${data.message}` : undefined,
    ]
      .filter(Boolean)
      .join("\n");

    setSubmitted(true);
    window.open(buildMailLink(message, "Free profile check request"), "_self");
  }

  return (
    <section className="bg-paper pb-24">
      <div className="mx-auto grid max-w-6xl gap-6 px-6 lg:grid-cols-[0.85fr_1.15fr]">
        {/* On phones the form comes first — that's the action; contact details follow it. */}
        <div className="order-2 grid gap-4 sm:grid-cols-2 lg:order-1 lg:block lg:space-y-4">
          {CONTACT_CARDS.map((card, index) => {
            const Icon = card.icon;
            return (
              <Reveal key={card.title} delay={index * 0.06}>
                <Card hover className="group">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brick/15 to-gold/10 text-brick ring-1 ring-inset ring-brick/10 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
                    <Icon size={20} />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-ink">{card.title}</h3>
                  <p className="mt-1 text-sm text-ink-muted">{card.description}</p>
                  {card.action && (
                    <LinkButton href={card.action.href} variant="secondary" className="mt-4 w-full">
                      {card.action.label}
                    </LinkButton>
                  )}
                </Card>
              </Reveal>
            );
          })}
          <Reveal delay={CONTACT_CARDS.length * 0.06}>
            <Card>
              <h3 className="font-display text-lg font-semibold text-ink">Follow us</h3>
              <p className="mt-1 text-sm text-ink-muted">Free guides and updates on our channels.</p>
              <SocialIconRow className="mt-4" />
            </Card>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="order-1 lg:order-2">
          <Card className="p-6 sm:p-10">
            {submitted ? (
              <SuccessBurst />
            ) : (
              <form onSubmit={handleSubmit(onSubmit)}>
                <p className="text-xs font-bold uppercase tracking-wide text-brick">
                  Free Profile Check
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
                  Tell us about yourself.
                </h2>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <Field label="Name" error={errors.name?.message}>
                    <input className={fieldInputClass} placeholder="Your full name" {...register("name")} />
                  </Field>
                  <Field label="Phone number" error={errors.phone?.message}>
                    <input
                      className={fieldInputClass}
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="+92 3xx xxxxxxx"
                      {...register("phone")}
                    />
                  </Field>
                  <Field label="Qualification" error={errors.qualification?.message}>
                    <input
                      className={fieldInputClass}
                      placeholder="e.g. BS Physics"
                      {...register("qualification")}
                    />
                  </Field>
                  <Field label="CGPA / Percentage" error={errors.score?.message}>
                    <input className={fieldInputClass} placeholder="e.g. 3.2 / 75%" {...register("score")} />
                  </Field>
                  <Field label="Desired Degree" error={errors.degree?.message}>
                    <select className={fieldInputClass} {...register("degree")}>
                      <option value="Bachelor">Bachelor</option>
                      <option value="Master">Master</option>
                      <option value="PhD">PhD</option>
                    </select>
                  </Field>
                  <Field label="Field of Study" error={errors.fieldOfStudy?.message}>
                    <input
                      className={fieldInputClass}
                      placeholder="e.g. Computer Science"
                      {...register("fieldOfStudy")}
                    />
                  </Field>
                  <Field label="Language Test" error={errors.languageTest?.message}>
                    <select className={fieldInputClass} {...register("languageTest")}>
                      {LANGUAGE_TESTS.map((test) => (
                        <option key={test} value={test}>
                          {test}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Score / Grade">
                    <input
                      className={fieldInputClass}
                      placeholder="e.g. IELTS 6.5 · German B1"
                      {...register("languageScore")}
                    />
                  </Field>
                  <div className="sm:col-span-2">
                    <Field label="Message">
                      <textarea
                        rows={4}
                        className={fieldInputClass}
                        placeholder="Tell us what you need help with"
                        {...register("message")}
                      />
                    </Field>
                  </div>
                </div>
                <Button type="submit" disabled={isSubmitting} className="mt-6 w-full">
                  Submit My Profile <ArrowRight size={16} />
                </Button>
                <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-ink-muted">
                  <Lock size={12} /> Your information stays private.
                </p>
              </form>
            )}
          </Card>
        </Reveal>
      </div>
    </section>
  );
}
