"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children?: ReactNode;
  className?: string;
  /**
   * Softens the page behind the dialog. Used by the wider content forms so
   * the card reads as its own surface instead of blending into the table.
   */
  blurBackdrop?: boolean;
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  className,
  blurBackdrop = false,
}: DialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previouslyFocused.current = document.activeElement as HTMLElement;

    const focusable = dialogRef.current?.querySelector<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    focusable?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab") {
        const focusables = dialogRef.current?.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables || focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      previouslyFocused.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <>
      {/* Backdrop sits below the scroll container; clicks on the empty space
          around the card are handled by that container instead, so the card
          can stay scrollable when it is taller than the viewport. It is
          stacked above the app chrome (sidebars sit at z-50) so the page
          behind the card, sidebar included, is blurred. */}
      <div
        aria-hidden="true"
        className={cn("fixed inset-0 z-[60] bg-[#1c1813]/55", blurBackdrop && "backdrop-blur-sm")}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? "dialog-title" : undefined}
        aria-describedby={description ? "dialog-desc" : undefined}
        className="fixed inset-0 z-[70] overflow-y-auto p-4"
        onClick={(event) => {
          // Any click that does not land inside the card itself (the padding,
          // the margin around a short card, or the space below a tall one)
          // closes the dialog.
          if (dialogRef.current && !dialogRef.current.contains(event.target as Node)) {
            onClose();
          }
        }}
      >
        <div className="flex min-h-full items-center justify-center">
          <div
            ref={dialogRef}
            className={cn(
              "surface-plate relative w-full max-w-md rounded-lg p-6",
              className
            )}
          >
            {title && (
              <h2 id="dialog-title" className="font-heading text-xl font-semibold leading-tight text-fg">
                {title}
              </h2>
            )}
            {description && (
              <p id="dialog-desc" className="mt-1.5 text-sm leading-relaxed text-text-muted">
                {description}
              </p>
            )}
            <div className={cn(title && "mt-4")}>{children}</div>
          </div>
        </div>
      </div>
    </>,
    document.body
  );
}
