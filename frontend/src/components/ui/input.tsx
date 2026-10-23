import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

/** A ruled form field: paper inset, hairline edge, brick focus rule. */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const inputId = id ?? props.name;
    const hintId = hint ? `${inputId}-hint` : undefined;
    const errorId = error ? `${inputId}-error` : undefined;

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-text-muted"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={cn(errorId, hintId)}
          className={cn(
            "h-11 w-full rounded-sm border bg-input px-3.5 text-sm text-fg",
            "shadow-[inset_0_1px_2px_rgba(78,54,30,0.06)]",
            "placeholder:text-text-subtle",
            "transition-colors hover:border-border-strong",
            "focus-visible:outline-none focus-visible:border-primary focus-visible:shadow-[inset_0_1px_2px_rgba(78,54,30,0.06),0_0_0_3px_color-mix(in_srgb,var(--primary)_18%,transparent)]",
            "disabled:cursor-not-allowed disabled:opacity-50",
            error ? "border-danger" : "border-border-strong",
            className
          )}
          {...props}
        />
        {hint && !error && (
          <p id={hintId} className="text-[0.6875rem] leading-snug text-text-subtle">
            {hint}
          </p>
        )}
        {error && (
          <p id={errorId} role="alert" className="text-[0.6875rem] font-medium text-danger">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
