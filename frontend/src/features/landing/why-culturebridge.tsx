import { SectionHeading } from "@/components/section-heading";

const principles = [
  {
    title: "Context, not just vocabulary",
    description:
      "Learn when to use an expression, who it's appropriate with, and the cultural weight it carries.",
  },
  {
    title: "Practice through situations",
    description:
      "Interactive scenarios let you make real choices and see their cultural impact — safely, before it matters.",
  },
  {
    title: "Cultural awareness, measurable",
    description:
      "Track your growth across Communication, Respect, Adaptability, and Cultural Knowledge.",
  },
  {
    title: "Respectful by design",
    description:
      "Culture Insights describe common patterns, never stereotypes. Individual experiences always vary.",
  },
];

export function WhyCultureBridgeSection() {
  return (
    <section aria-labelledby="why-title" className="border-b border-border">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <SectionHeading
          align="center"
          eyebrow="Why CultureBridge"
          title="Built for genuine cross-cultural understanding"
          description="Not another language app. A platform designed to teach communication, not just translation."
          className="mx-auto mb-10"
        />

        {/* Open layout with dividers, not cards-in-cards */}
        <div className="grid gap-x-8 gap-y-8 border-t border-border pt-8 sm:grid-cols-2">
          {principles.map((principle, i) => (
            <div
              key={principle.title}
              className="flex flex-col gap-2 border-b border-border pb-8 last:border-b-0 last:pb-0 sm:[&:nth-child(2n)]:border-b sm:[&:nth-child(2n)]:pb-8"
            >
              <span className="font-heading text-sm font-bold text-primary/70">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="font-heading text-lg font-semibold text-fg">
                {principle.title}
              </h3>
              <p className="text-sm leading-relaxed text-text-muted">
                {principle.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
