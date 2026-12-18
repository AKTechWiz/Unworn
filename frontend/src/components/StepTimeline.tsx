import * as React from "react";
import { AlertCircle, Check, Clock } from "lucide-react";

import { cn } from "@/lib/utils";

export interface TimelineStep {
  id: string;
  label: string;
  detail?: string;
  timestamp?: string;
  status: "complete" | "current" | "upcoming" | "blocked";
}

export interface StepTimelineProps {
  steps: TimelineStep[];
  className?: string;
}

export function StepTimeline({ steps, className }: StepTimelineProps) {
  return (
    <ol
      aria-label="Progress steps"
      className={cn(
        "grid gap-4 md:grid-cols-5 md:gap-3",
        className
      )}
    >
      {steps.map((step, idx) => {
        const isLast = idx === steps.length - 1;
        return (
          <li key={step.id} className="relative flex gap-3 md:flex-col md:gap-2">
            {/* Connector line */}
            {!isLast ? (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute left-3.5 top-8 bottom-[-1rem] w-px md:left-8 md:right-[-0.75rem] md:top-3.5 md:bottom-auto md:h-px md:w-auto",
                  step.status === "complete" ? "bg-primary" : "border-l border-dashed border-line md:border-l-0 md:border-t"
                )}
              />
            ) : null}

            {/* Step Marker */}
            <div
              className={cn(
                "relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums",
                step.status === "complete" &&
                  "border-primary bg-primary text-primary-foreground",
                step.status === "current" &&
                  "border-accent bg-surface text-accent ring-4 ring-accent/15",
                step.status === "upcoming" &&
                  "border-line bg-paper text-muted",
                step.status === "blocked" &&
                  "border-danger bg-danger/10 text-danger"
              )}
            >
              {step.status === "complete" ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : step.status === "current" ? (
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              ) : step.status === "blocked" ? (
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <span>{idx + 1}</span>
              )}
            </div>

            {/* Label & Metadata */}
            <div className="min-w-0 space-y-0.5 pb-1">
              <p
                className={cn(
                  "text-sm font-medium leading-tight",
                  step.status === "upcoming" ? "text-muted" : "text-ink"
                )}
              >
                {step.label}
              </p>
              {step.detail ? (
                <p className="text-xs leading-relaxed text-muted">{step.detail}</p>
              ) : null}
              {step.timestamp ? (
                <p className="text-[11px] font-medium text-primary tabular-nums">
                  {step.timestamp}
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
