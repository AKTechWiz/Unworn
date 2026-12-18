import * as React from "react";
import { Lock } from "lucide-react";

import { cn } from "@/lib/utils";

export interface TokenTagProps {
  amount: number;
  variant?: "default" | "compact" | "locked" | "held";
  label?: string;
  className?: string;
}

export function TokenTag({
  amount,
  variant = "default",
  label,
  className,
}: TokenTagProps) {
  const isLocked = variant === "locked";
  const isHeld = variant === "held";
  const isCompact = variant === "compact";

  const accessibleText = label
    ? `${amount} ${label}`
    : isLocked
      ? `${amount} locked tokens`
      : isHeld
        ? `${amount} held tokens`
        : `${amount} tokens`;

  return (
    <span
      aria-label={accessibleText}
      className={cn(
        "relative inline-flex items-center gap-1.5 select-none font-medium tabular-nums transition-colors",
        isCompact ? "h-7 pl-5 pr-2.5 text-xs" : "h-8 pl-6 pr-3 text-sm",
        isLocked
          ? "border border-line bg-paper text-muted"
          : isHeld
            ? "border border-warning/40 bg-token-gold-soft text-warning"
            : "border border-token-gold/40 bg-token-gold-soft text-ink",
        "rounded-r-[10px] rounded-l-[4px]",
        className
      )}
      style={{
        clipPath: "polygon(9px 0%, 100% 0%, 100% 100%, 9px 100%, 0% 50%)",
      }}
    >
      {/* Punched hang-tag hole */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute left-2.5 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full border bg-paper",
          isLocked ? "border-muted/50" : "border-token-gold"
        )}
      />
      {isLocked ? (
        <Lock className="h-3 w-3 shrink-0 text-muted" aria-hidden="true" />
      ) : null}
      <span className={cn("font-semibold", !isLocked && !isHeld && "text-token-gold")}>
        {amount}
      </span>
      <span className="text-[11px] font-normal text-muted">
        {label ?? (isLocked ? "locked" : isHeld ? "held" : "tok")}
      </span>
    </span>
  );
}
