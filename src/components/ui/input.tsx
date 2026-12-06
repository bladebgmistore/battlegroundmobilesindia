"use client";

/**
 * Input — shadcn-shaped, glass-skinned.
 * `bg-background` / `border-input` / `ring-ring` resolve through the @theme
 * bridge in globals.css, so a pasted shadcn form keeps working unchanged.
 */
import * as React from "react";

import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, type, ...props }, ref) => (
  <input
    type={type}
    ref={ref}
    className={cn(
      "flex h-11 w-full rounded-full border border-black/[.07] bg-black/[.025] px-4 py-2 text-[13.5px] text-[#101010]",
      "backdrop-blur-sm transition-colors placeholder:text-[#867E6E]",
      "hover:border-black/[.12]",
      "focus-visible:border-[#B8351F]/55 focus-visible:bg-black/[.045] focus-visible:outline-none",
      "focus-visible:ring-4 focus-visible:ring-[#B8351F]/10",
      "disabled:cursor-not-allowed disabled:opacity-50",
      "file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-[#101010]",
      className,
    )}
    {...props}
  />
));
Input.displayName = "Input";

export { Input };
