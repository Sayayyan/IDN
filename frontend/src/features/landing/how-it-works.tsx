import { SectionHeading } from "@/components/section-heading";

const steps = [
  {
    num: "01",
    title: "Learn",
    description: "Learn useful language and expressions in their cultural context.",
  },
  {
    num: "02",
    title: "Understand",
    description: "Understand the cultural context — when, why, and with whom.",
  },
  {
    num: "03",
    title: "Experience",
    description: "Use what you learned in interactive, branching situations.",
  },
  {
    num: "04",
    title: "Connect",
    description: "Build confidence communicating across cultures.",
  },
];

export function HowItWorksSection() {
  return (
    <section aria-labelledby="how-title" id="how-it-works" className="border-b border-border bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <SectionHeading
          align="center"
          eyebrow="Learning philosophy"
          title="How CultureBridge works"
          description="Four steps that turn memorising words into genuine cultural understanding."
          className="mx-auto"
        />

        {/* Desktop: horizontal progression with connectors */}
        <ol className="mt-12 hidden gap-0 lg:grid lg:grid-cols-4" aria-label="Learning steps">
          {steps.map((step, i) => (
            <li
              key={step.num}
              className="relative flex flex-col gap-3 border-l-2 border-border px-6 first:pl-0 first:border-l-2 first:border-primary"
            >
              {/* Connector arrow */}
              {i < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute -right-3 top-7 hidden h-6 w-6 items-center justify-center text-text-subtle lg:flex"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </span>
              )}
              <span className="font-heading text-2xl font-bold text-primary/70">
                {step.num}
              </span>
              <h3 className="font-heading text-lg font-semibold uppercase tracking-wide text-fg">
                {step.title}
              </h3>
              <p className="text-sm leading-relaxed text-text-muted">
                {step.description}
              </p>
            </li>
          ))}
        </ol>

        {/* Mobile: vertical flow */}
        <ol className="mt-10 flex flex-col gap-6 lg:hidden" aria-label="Learning steps">
          {steps.map((step, i) => (
            <li key={step.num} className="flex gap-4">
              <div className="flex flex-col items-center">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 font-heading text-sm font-bold text-primary">
                  {step.num}
                </span>
                {i < steps.length - 1 && (
                  <span aria-hidden="true" className="mt-2 h-full w-px flex-1 bg-border" />
                )}
              </div>
              <div className="flex flex-col gap-1 pb-2">
                <h3 className="font-heading text-base font-semibold uppercase tracking-wide text-fg">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-text-muted">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
