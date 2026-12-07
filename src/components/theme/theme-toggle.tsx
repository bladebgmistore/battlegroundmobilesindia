"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./theme-provider";

/**
 * ThemeToggle — the light/dark switch in the header.
 *
 * Two icons in a pill, one lit and one dimmed. The active icon sits in a
 * compact inset well; the inactive one is just an outline. No sliding knob —
 * a disc wide enough to hold an icon had to overlap both icons to travel
 * between them, which read as a stray bubble sitting on top of the switch.
 *
 * The well is inset by the same 3px on every side, so it never touches the
 * pill's ring at any size or zoom level.
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      title={dark ? "Light theme" : "Dark theme"}
      onClick={toggle}
      className={`group relative flex shrink-0 items-center gap-[2px] rounded-full bg-black/[.05] p-[2px] ring-1 ring-black/[.10] transition-colors duration-300 hover:bg-black/[.08] sm:gap-[3px] sm:p-[3px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${className}`}
    >
      <span
        aria-hidden
        className={`grid h-[22px] w-[22px] place-items-center rounded-full transition-colors duration-300 sm:h-[26px] sm:w-[26px] ${
          dark
            ? "bg-transparent text-[var(--text-faint)]"
            : "bg-[var(--sheet)] text-[var(--text)] shadow-[0_1px_2px_rgba(0,0,0,.16)] ring-1 ring-black/[.09]"
        }`}
      >
        <Sun className="h-[13px] w-[13px]" aria-hidden />
      </span>

      <span
        aria-hidden
        className={`grid h-[22px] w-[22px] place-items-center rounded-full transition-colors duration-300 sm:h-[26px] sm:w-[26px] ${
          dark
            ? "bg-[var(--sheet)] text-[var(--text)] shadow-[0_1px_2px_rgba(0,0,0,.16)] ring-1 ring-black/[.09]"
            : "bg-transparent text-[var(--text-faint)]"
        }`}
      >
        <Moon className="h-[13px] w-[13px]" aria-hidden />
      </span>
    </button>
  );
}
