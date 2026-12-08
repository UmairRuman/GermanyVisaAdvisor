import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";
import { StatsBand } from "@/components/sections/stats-band";
import { StoriesBrowser } from "@/components/sections/stories-browser";
import { getContent } from "@/lib/server/content-store";

export const metadata: Metadata = {
  title: "Student Success Stories | GermanyChalo",
  description: "Student reviews and visa approvals from Pakistani students we have guided to Germany.",
};

export default async function SuccessStoriesPage() {
  const { stats, universities, reviews, proof } = await getContent();
  return (
    <>
      <PageHero
        eyebrow="Success Stories"
        title={
          <>
            Dreams Become
            <br />
            <span className="text-brick">Success Stories.</span>
          </>
        }
        description="Student reviews and visa approvals in one place."
      />
      <StatsBand stats={stats} universities={universities.length} reviews={reviews.length} />
      <StoriesBrowser reviews={reviews} proof={proof} />
    </>
  );
}
