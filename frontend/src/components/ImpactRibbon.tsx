"use client";

import * as React from "react";
import { Droplets, Info, Leaf } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface ImpactRibbonProps {
  co2KgLow: number;
  co2KgHigh: number;
  waterLitersLow: number;
  waterLitersHigh: number;
  source: string;
  displacementNote?: string;
  className?: string;
}

export function ImpactRibbon({
  co2KgLow,
  co2KgHigh,
  waterLitersLow,
  waterLitersHigh,
  source,
  displacementNote = "Assumes one secondhand exchange replaces one new retail purchase.",
  className,
}: ImpactRibbonProps) {
  const [showInfo, setShowInfo] = React.useState(false);

  return (
    <aside
      aria-label="Estimated environmental savings"
      className={cn(
        "rounded-[10px] border border-primary/15 bg-sage p-4 text-sage-ink",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <div className="flex items-center gap-2">
            <Leaf className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <div className="text-sm">
              <span className="font-semibold tabular-nums">
                {co2KgLow}–{co2KgHigh} kg CO₂e
              </span>{" "}
              <span className="text-primary/80">avoided</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Droplets className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <div className="text-sm">
              <span className="font-semibold tabular-nums">
                {waterLitersLow.toLocaleString()}–{waterLitersHigh.toLocaleString()} L
              </span>{" "}
              <span className="text-primary/80">water saved</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className="border-primary/25 bg-surface/80 text-primary">
            Estimate
          </Badge>
          <button
            type="button"
            onClick={() => setShowInfo((prev) => !prev)}
            aria-expanded={showInfo}
            aria-label="Show sustainability estimate source"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-primary/20 bg-surface/70 text-primary transition-colors hover:bg-surface cursor-pointer"
          >
            <Info className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {showInfo ? (
        <div className="mt-3 border-t border-primary/15 pt-2.5 text-xs leading-relaxed text-primary/90">
          <p>
            <span className="font-semibold">Source:</span> {source}
          </p>
          <p className="mt-0.5 text-primary/80">{displacementNote}</p>
        </div>
      ) : null}
    </aside>
  );
}
