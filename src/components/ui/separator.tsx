"use client";

/**
 * Separator — Radix primitive on Aurora Glass tokens.
 * The hairline is a glass edge, not a 1px black line.
 */
import * as SeparatorPrimitive from "@radix-ui/react-separator";
import * as React from "react";

import { cn } from "@/lib/utils";

const Separator = React.forwardRef<
  React.ElementRef<typeof SeparatorPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SeparatorPrimitive.Root>
>(({ className, orientation = "horizontal", decorative = true, ...props }, ref) => (
  <SeparatorPrimitive.Root
    ref={ref}
    decorative={decorative}
    orientation={orientation}
    className={cn(
      "shrink-0",
      orientation === "horizontal" ? "h-px w-full" : "h-full w-px",
      className,
    )}
    style={{
      background:
        orientation === "horizontal"
          ? "linear-gradient(90deg, transparent, rgba(255,255,255,.16), transparent)"
          : "linear-gradient(180deg, transparent, rgba(255,255,255,.16), transparent)",
    }}
    {...props}
  />
));
Separator.displayName = SeparatorPrimitive.Root.displayName;

export { Separator };
