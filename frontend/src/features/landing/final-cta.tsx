import Link from "next/link";
import { Button } from "@/components/ui/button";

export function FinalCtaSection() {
  return (
    <section aria-labelledby="final-cta-title" className="border-t border-border bg-surface">
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">
          Begin today
        </p>
        <h2
          id="final-cta-title"
          className="mt-3 font-heading text-3xl font-semibold tracking-tight text-fg sm:text-4xl"
        >
          Ready to go beyond borders?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-text-muted">
          Create a free account and start your first cultural journey today. No pressure,
          no payment — just learning.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/register">
            <Button size="lg">Get Started Free</Button>
          </Link>
          <Link href="/explore">
            <Button variant="outline" size="lg">
              Explore First
            </Button>
          </Link>
        </div>
        <p className="mt-6 text-sm text-text-subtle">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </section>
  );
}
