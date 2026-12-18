import * as React from "react";

import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[10px] border border-dashed border-line bg-surface px-6 py-12 text-center",
        className
      )}
    >
      {/* Simple editorial line-art SVG (wooden hanger & stitched garment tag — no emoji) */}
      <svg
        width="76"
        height="64"
        viewBox="0 0 76 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="mb-4 text-primary"
      >
        <path
          d="M38 14C38 10.6863 40.6863 8 44 8C47.3137 8 50 10.6863 50 14C50 17.3137 47.3137 20 44 20H38V24"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <path
          d="M38 24L11 40.5C9.4 41.5 10.1 44 12 44H64C65.9 44 66.6 41.5 65 40.5L38 24Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M52 44V54C52 55.6569 53.3431 57 55 57H62C63.6569 57 65 55.6569 65 54V46.5L59.5 44"
          stroke="#B8892B"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="58.5" cy="50.5" r="1.25" fill="#B8892B" />
      </svg>

      <h3 className="font-heading text-xl font-medium text-ink">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
