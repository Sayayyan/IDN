"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserIcon, XIcon } from "./sidebar-icons";
import { cn } from "@/lib/utils";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * Circular profile button with a dropdown (name, email, link to Profile).
 * Used in the mobile top navbar; desktop uses the AppTopbar instead.
 */
export function ProfileMenuButton({
  name,
  email,
  isId,
}: {
  name: string;
  email: string;
  isId: boolean;
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // Close on outside click and Escape.
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Close the dropdown when navigating (derived during render, no effect needed).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    if (open) setOpen(false);
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={isId ? "Menu akun" : "Account menu"}
        className={cn(
          "flex h-11 w-11 items-center justify-center rounded-full border text-xs font-bold transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
          open
            ? "border-primary bg-primary text-white"
            : "border-border bg-primary/10 text-primary hover:bg-primary/20"
        )}
      >
        {open ? <XIcon className="h-4 w-4" /> : initials(name) || <UserIcon className="h-4 w-4" />}
      </button>

      {open && (
        <div
          role="menu"
          aria-label={isId ? "Menu akun" : "Account menu"}
          className="absolute right-0 top-12 w-56 rounded-xl border border-border bg-surface p-2 shadow-lg"
        >
          <div className="border-b border-border px-3 pb-2.5 pt-1.5">
            <p className="truncate text-sm font-semibold text-fg">{name}</p>
            <p className="truncate text-xs text-text-muted">{email}</p>
          </div>
          <ul className="pt-1.5">
            <li>
              <Link
                role="menuitem"
                href="/profile"
                className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-text-muted transition-colors hover:bg-surface-elevated hover:text-fg"
              >
                <UserIcon className="h-4 w-4" />
                {isId ? "Profil" : "Profile"}
              </Link>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
