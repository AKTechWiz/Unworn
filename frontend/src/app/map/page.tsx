"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { MapPin, ShieldCheck } from "lucide-react";

import { PageHeader } from "@/components/PageHeader";
import { TokenTag } from "@/components/TokenTag";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePreviewStore } from "@/lib/mocks/store";
import { cn } from "@/lib/utils";

const ApproximateMap = dynamic(
  () => import("@/components/map/ApproximateMap").then((m) => m.ApproximateMap),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[460px] w-full" />,
  }
);

export default function MapPage() {
  const { listings } = usePreviewStore();
  const published = React.useMemo(
    () => listings.filter((item) => item.status === "published"),
    [listings]
  );
  const [selectedId, setSelectedId] = React.useState<string | null>(
    published[0]?.id ?? null
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Privacy-first local pickup"
        title="Neighbourhood circles"
        description="Every listing renders only an approximate 1 km radius circle — exact street addresses are never plotted or exposed."
        action={<Badge variant="outline">Preview</Badge>}
      />

      <div className="flex items-center gap-2 rounded-[10px] border border-primary/20 bg-sage px-4 py-2.5 text-xs text-primary">
        <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          OpenStreetMap tiles with 1 km obfuscated circles. Tap a circle or card to focus.
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ApproximateMap
            listings={published}
            selectedId={selectedId}
            onSelectListing={setSelectedId}
          />
        </div>

        <aside className="space-y-3 lg:col-span-4">
          <h2 className="font-heading text-lg font-medium text-ink">
            Active circles ({published.length})
          </h2>
          <div className="max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
            {published.map((item) => (
              <div
                key={item.id}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-[10px] border p-3 transition-colors",
                  selectedId === item.id
                    ? "border-primary bg-surface"
                    : "border-line bg-surface/70 hover:bg-surface"
                )}
              >
                <button
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.imageAlt}
                    className="h-14 w-11 shrink-0 rounded-[6px] object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{item.title}</p>
                    <p className="flex items-center gap-1 text-xs text-muted">
                      <MapPin className="h-3 w-3" aria-hidden="true" />
                      {item.city} (~1 km)
                    </p>
                  </div>
                </button>

                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  {item.highestBidOrStart !== null ? (
                    <TokenTag amount={item.highestBidOrStart} variant="compact" />
                  ) : (
                    <Badge variant="sage">Swap</Badge>
                  )}
                  <Button variant="link" size="sm" asChild className="h-auto p-0 text-xs">
                    <Link href={`/listing/${item.id}`}>Open</Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
