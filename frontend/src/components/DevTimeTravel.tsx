"use client";

import * as React from "react";
import { Clock, FastForward, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { usePreviewStore } from "@/lib/mocks/store";

export function DevTimeTravel() {
  const { simulatedOffsetHours, advanceTime } = usePreviewStore();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);

  if (process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_DEV_TOOLS !== "true") {
    return null;
  }

  async function handleAdvance(hours: number) {
    // Try backend dev endpoint if available; always advance preview store state smoothly
    try {
      await fetch("/api/dev/advance-time", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ hours }),
      });
    } catch {
      // Ignore when backend Module 4 /dev/advance-time is not running
    }

    const summary = advanceTime(hours);
    toast({
      title: `Clock +${hours} hours`,
      description: summary,
      variant: "success",
    });
  }

  return (
    <div className="fixed bottom-20 left-4 z-30 md:bottom-5">
      {!open ? (
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setOpen(true)}
          className="h-10 gap-2 shadow-sm"
          aria-label="Open developer time travel panel"
        >
          <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          <span className="tabular-nums">
            Dev clock {simulatedOffsetHours > 0 ? `(+${simulatedOffsetHours}h)` : ""}
          </span>
        </Button>
      ) : (
        <div
          role="region"
          aria-label="Developer time travel controls"
          className="w-72 rounded-[10px] border border-line bg-surface p-4 shadow-md"
        >
          <div className="flex items-center justify-between gap-2 border-b border-line pb-2.5">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
              <span className="text-sm font-medium text-ink">Advance time</span>
              <Badge variant="outline">DEV</Badge>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close dev clock panel"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-muted hover:bg-paper hover:text-ink cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-muted">
            Shift bid expiry, 3-day auto-confirm, and 48-hour escrow release timers.
            Offset: <strong className="tabular-nums text-ink">+{simulatedOffsetHours}h</strong>
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Button variant="secondary" size="sm" onClick={() => handleAdvance(24)}>
              <FastForward className="h-3 w-3" aria-hidden="true" />
              +24h
            </Button>
            <Button variant="secondary" size="sm" onClick={() => handleAdvance(48)}>
              <FastForward className="h-3 w-3" aria-hidden="true" />
              +48h
            </Button>
            <Button size="sm" onClick={() => handleAdvance(72)}>
              <FastForward className="h-3 w-3" aria-hidden="true" />
              +72h
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
