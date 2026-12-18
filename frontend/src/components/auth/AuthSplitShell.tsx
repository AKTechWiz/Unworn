import * as React from "react";
import Link from "next/link";

export interface AuthSplitShellProps {
  title: string;
  subtitle: string;
  photoSrc?: string;
  photoAlt?: string;
  caption?: string;
  children: React.ReactNode;
}

export function AuthSplitShell({
  title,
  subtitle,
  photoSrc = "/demo/wool-trench.jpg",
  photoAlt = "Tailored camel wool-blend trench coat hanging on a cedar hanger",
  caption = "Every garment passes a condition check before tokens move — keeping swaps calm, honest, and easy to trust.",
  children,
}: AuthSplitShellProps) {
  return (
    <div className="mx-auto grid max-w-[1040px] items-stretch gap-8 py-2 lg:grid-cols-12 lg:py-6">
      <div className="flex flex-col justify-center rounded-[10px] border border-line bg-surface p-6 sm:p-8 lg:col-span-6">
        <div className="mb-6 space-y-1.5">
          <Link
            href="/"
            className="inline-block font-heading text-xl font-semibold text-primary"
          >
            Unworn
          </Link>
          <h1 className="font-heading text-3xl font-medium text-ink">{title}</h1>
          <p className="text-sm leading-relaxed text-muted">{subtitle}</p>
        </div>
        {children}
      </div>

      <aside className="hidden overflow-hidden rounded-[10px] border border-line bg-surface lg:col-span-6 lg:flex lg:flex-col">
        <div className="relative flex-1 bg-paper">
          <img
            src={photoSrc}
            alt={photoAlt}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="border-t border-line bg-surface p-5">
          <p className="font-heading text-base font-medium text-ink">
            Secondhand without the guesswork
          </p>
          <p className="mt-1 text-sm leading-relaxed text-muted">{caption}</p>
        </div>
      </aside>
    </div>
  );
}
