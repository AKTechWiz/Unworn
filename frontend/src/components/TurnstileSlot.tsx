"use client";

import * as React from "react";
import { CheckCircle2, Shield } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface TurnstileSlotProps {
  onToken: (token: string) => void;
  className?: string;
}

/**
 * Turnstile slot component.
 * When NEXT_PUBLIC_TURNSTILE_SITE_KEY is unset, renders a clearly labelled
 * STUB verification box matching Cloudflare Turnstile's test pass behaviour.
 */
export function TurnstileSlot({ onToken, className }: TurnstileSlotProps) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const [checked, setChecked] = React.useState(true);

  React.useEffect(() => {
    if (!siteKey && checked) {
      onToken("1x00000000000000000000AA");
    }
  }, [siteKey, checked, onToken]);

  if (siteKey) {
    return (
      <div
        className={cn(
          "rounded-[10px] border border-line bg-paper p-3 text-xs text-muted",
          className
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-medium text-ink">
            <Shield className="h-4 w-4 text-primary" aria-hidden="true" />
            Cloudflare Turnstile active
          </span>
          <Badge variant="sage">Site key configured</Badge>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-[10px] border border-line bg-paper px-3.5 py-2.5",
        className
      )}
    >
      <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => {
            const next = e.target.checked;
            setChecked(next);
            onToken(next ? "1x00000000000000000000AA" : "");
          }}
          className="h-4 w-4 accent-[#1F4D3A]"
        />
        <span className="inline-flex items-center gap-1.5">
          <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
          Human verification passed
        </span>
      </label>
      <Badge variant="outline" title="TURNSTILE_ENABLED=false dev stub">
        STUB
      </Badge>
    </div>
  );
}
