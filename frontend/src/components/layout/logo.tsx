import Image from "next/image";
import { cn } from "@/lib/utils";

export interface LogoProps {
  className?: string;
  showText?: boolean;
}

/**
 * Brand mark: two landmarks joined by a bridge in front of a globe.
 * The source artwork lives in /public/brand; size it from the parent with
 * `[&_img]:h-*` overrides (width follows the 400x224 aspect ratio).
 */
export function Logo({ className, showText = true }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Image
        src="/brand/culturebridge-logo.png"
        alt={showText ? "" : "CultureBridge"}
        width={400}
        height={224}
        priority
        className="h-8 w-auto shrink-0"
      />
      {showText && (
        <span className="font-heading text-[1.0625rem] font-semibold tracking-[-0.02em] text-fg">
          CultureBridge
        </span>
      )}
    </span>
  );
}
