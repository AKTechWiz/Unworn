import * as React from "react";

import { cn } from "@/lib/utils";

export interface StitchedDividerProps {
  label?: string;
  className?: string;
}

export function StitchedDivider({ label, className }: StitchedDividerProps) {
  return (
    <div
      role="separator"
      aria-label={label}
      className={cn("relative my-8 flex items-center", className)}
    >
      <div className="w-full border-t border-dashed border-line" />
      {label ? (
        <span className="mx-3 shrink-0 bg-paper px-2 text-xs font-medium uppercase tracking-wider text-muted">
          {label}
        </span>
      ) : null}
      {label ? <div className="w-full border-t border-dashed border-line" /> : null}
    </div>
  );
}
