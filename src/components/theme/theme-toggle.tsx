"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./theme-provider";

/**
 * ThemeToggle — the switch in the header.
 *
 * One button, one job. The knob is a small disc that slides between the two
 * icons; the icon that is *not* active dims, so the control reads as a
 * position rather than two separate buttons.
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
      className={`group relative grid h-8 w-[58px] shrink-0 place-items-center rounded-full bg-black/[.05] ring-1 ring-black/[.10] transition-colors duration-300 hover:bg-black/[.08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${className}`}
    >
      {/* track icons */}
      <span className="pointer-events-none absolute inset-0 flex items-center justify-between px-[7px]">
        <Sun
          className={`h-3.5 w-3.5 transition-colors duration-300 ${
            dark ? "text-[var(--text-faint)]" : "text-[var(--text)]"
          }`}
          aria-hidden
        />
        <Moon
          className={`h-3.5 w-3.5 transition-colors duration-300 ${
            dark ? "text-[var(--text)]" : "text-[var(--text-faint)]"
          }`}
          aria-hidden
        />
      </span>

      {/* knob */}
      <span
        aria-hidden
        className="absolute left-[3px] top-1/2 h-[22px] w-[22px] -translate-y-1/2 rounded-full bg-[var(--bg)] shadow-[0_1px_3px_rgba(0,0,0,.22)] ring-1 ring-black/[.08] transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)]"
        style={{ transform: `translateY(-50%) translateX(${dark ? "27px" : "0px"})` }}
      />
    </button>
  );
}
