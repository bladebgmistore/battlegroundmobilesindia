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
      "flex h-11 w-full rounded-full border border-white/[.07] bg-white/[.025] px-4 py-2 text-[13.5px] text-[#f2f5fa]",
      "backdrop-blur-sm transition-colors placeholder:text-[#7e8aa0]",
      "hover:border-white/[.12]",
      "focus-visible:border-[#8fdcff]/55 focus-visible:bg-white/[.045] focus-visible:outline-none",
      "focus-visible:ring-4 focus-visible:ring-[#8fdcff]/10",
      "disabled:cursor-not-allowed disabled:opacity-50",
      "file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-[#f2f5fa]",
      className,
    )}
    {...props}
  />
));
Input.displayName = "Input";

export { Input };
