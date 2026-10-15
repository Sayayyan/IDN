import { cn } from "@/lib/utils";

export interface LogoProps {
  className?: string;
  showText?: boolean;
}

export function Logo({ className, showText = true }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="7" fill="var(--color-primary)" />
        <path
          d="M16 7C11 7 7 11 7 16s4 9 9 9 9-4 9-9-4-9-9-9Zm0 2.5c1.4 0 2.7.4 3.8 1.1-1.2.9-2.5 1.7-3.8 2.3-1.3-.6-2.6-1.4-3.8-2.3 1.1-.7 2.4-1.1 3.8-1.1ZM9.6 12.1c1.4 1 2.9 1.9 4.4 2.6-1 .4-2 .9-2.9 1.5-.6-1.3-1.2-2.7-1.5-4.1Zm12.8 0c-.3 1.4-.9 2.8-1.5 4.1-.9-.6-1.9-1.1-2.9-1.5 1.5-.7 3-1.6 4.4-2.6ZM16 17.5c1.2.5 2.3 1.1 3.4 1.8-1 1.4-2.4 2.4-4 2.6v-4.8c.2 0 .4.2.6.4Zm-1.2-2.7v6.9c-1.6-.3-3-1.2-4-2.6 1.1-.7 2.2-1.3 3.4-1.8.2-.2.4-.4.6-.5Z"
          fill="white"
        />
      </svg>
      {showText && (
        <span className="font-heading text-base font-semibold tracking-tight text-fg">
          CultureBridge
        </span>
      )}
    </span>
  );
}
