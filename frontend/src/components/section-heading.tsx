import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  title: ReactNode;
  description?: ReactNode;
  /** Small mono eyebrow above the title. */
  kicker?: ReactNode;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  title,
  description,
  kicker,
  align = "left",
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2",
        align === "center" && "items-center text-center",
        className
      )}
    >
      {kicker && (
        <p className={cn("kicker flex items-center gap-2", align === "center" && "justify-center")}>
          <span aria-hidden="true" className="inline-block h-px w-6 bg-border-strong" />
          {kicker}
        </p>
      )}
      <h2
        className={cn(
          "display-lg text-2xl text-fg sm:text-[1.9rem]",
          align === "center" && "max-w-2xl"
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-1 text-[0.9375rem] leading-relaxed text-text-muted",
            align === "center" ? "max-w-2xl" : "max-w-xl"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
