import * as React from "react";
import { BookOpen, MapPin, Stamp } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface PassportOwner {
  position: number;
  ownerName: string;
  city?: string | null;
  acquiredAt: string;
  note?: string;
  isOriginal?: boolean;
  isCurrent?: boolean;
}

export interface GarmentPassportProps {
  owners: PassportOwner[];
  reuseCount: number;
  garmentCode?: string;
  className?: string;
}

export function GarmentPassport({
  owners,
  reuseCount,
  garmentCode = "UW-PASSPORT",
  className,
}: GarmentPassportProps) {
  return (
    <section
      aria-label="Garment passport lineage"
      className={cn(
        "rounded-[10px] border border-line bg-surface p-5 sm:p-6",
        className
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-dashed border-line pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted">
            <BookOpen className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>Garment Passport</span>
            <span className="text-line">•</span>
            <span className="tabular-nums">{garmentCode}</span>
          </div>
          <h3 className="font-heading text-lg font-medium text-ink">
            Ownership &amp; reuse lineage
          </h3>
        </div>

        <Badge variant="sage" className="tabular-nums">
          Reused {reuseCount} {reuseCount === 1 ? "time" : "times"}
        </Badge>
      </div>

      <ol className="relative mt-5 space-y-5 pl-6">
        {/* Dashed stitch line */}
        <span
          aria-hidden="true"
          className="absolute bottom-2 left-[11px] top-2 w-0 border-l-2 border-dashed border-line"
        />

        {owners.map((entry) => (
          <li key={entry.position} className="relative flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            {/* Stitch node */}
            <span
              aria-hidden="true"
              className={cn(
                "absolute -left-6 top-1 flex h-6 w-6 items-center justify-center rounded-full border text-[10px] font-semibold tabular-nums",
                entry.isCurrent
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-line bg-paper text-ink"
              )}
            >
              {String(entry.position).padStart(2, "0")}
            </span>

            <div className="space-y-0.5 pl-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium text-ink">{entry.ownerName}</span>
                {entry.isOriginal ? (
                  <Badge variant="outline">Original lister</Badge>
                ) : null}
                {entry.isCurrent ? (
                  <Badge variant="terracotta">Current keeper</Badge>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                {entry.city ? (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    {entry.city}
                  </span>
                ) : null}
                {entry.note ? <span>• {entry.note}</span> : null}
              </div>
            </div>

            {/* Passport Stamp */}
            <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-dashed border-primary/40 bg-paper px-3 py-1 text-xs font-medium text-primary tabular-nums">
              <Stamp className="h-3 w-3" aria-hidden="true" />
              <span>{entry.acquiredAt}</span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
