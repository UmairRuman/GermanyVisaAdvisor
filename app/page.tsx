import { Hero } from "@/components/sections/hero";
import { Journey } from "@/components/sections/journey";
import { ConvictionBand } from "@/components/sections/conviction-band";
import { ServicesTeaser } from "@/components/sections/services-teaser";
import { ToolsTeaser } from "@/components/sections/tools-teaser";
import { SuccessTeaser } from "@/components/sections/success-teaser";
import { StatsBand } from "@/components/sections/stats-band";
import { AssessmentForm } from "@/components/sections/assessment-form";
import { FinalCta } from "@/components/sections/final-cta";
import { getContent } from "@/lib/server/content-store";

export default async function Home() {
  const { stats, services, universities, reviews } = await getContent();
  return (
    <>
      <Hero studentsGuided={stats.studentsGuided} services={services.map((s) => s.title)} />
      <Journey />
      <ConvictionBand />
      <ServicesTeaser universities={universities} />
      <ToolsTeaser />
      <StatsBand stats={stats} universities={universities.length} reviews={reviews.length} />
      <SuccessTeaser reviews={reviews} />
      <AssessmentForm />
      <FinalCta />
    </>
  );
}
