/**
 * `cn` — Watermelon UI / shadcn-style classnames joiner.
 * Adapted from Watermelon Platform (MIT) `src/lib/utils.ts` pattern.
 */
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
