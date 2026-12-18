"use client";

import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";

import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { StitchedDivider } from "@/components/StitchedDivider";
import { TokenTag } from "@/components/TokenTag";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { usePreviewStore } from "@/lib/mocks/store";

export default function ExchangesPage() {
  const { exchanges, bids, swapOffers } = usePreviewStore();
  const activeBids = bids.filter(
    (b) => b.bidderId === "current-user" && b.status === "active"
  );
  const pendingSwaps = swapOffers.filter(
    (s) => s.offererId === "current-user" && s.status === "requested"
  );

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Handover & escrow"
        title="Exchanges & offers"
        description="Track active handovers, 3-day auto-confirmations, and the 48-hour return window before tokens settle."
        action={<Badge variant="outline">Preview data</Badge>}
      />

      <section className="space-y-4">
        <h2 className="font-heading text-xl font-medium text-ink">Active &amp; past exchanges</h2>
        {exchanges.length === 0 ? (
          <EmptyState
            title="No exchanges yet"
            description="When a bid or swap offer is accepted, your handover timeline appears here."
            action={
              <Button asChild>
                <Link href="/browse">Browse garments</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4">
            {exchanges.map((ex) => (
              <div
                key={ex.id}
                className="flex flex-col gap-4 rounded-[10px] border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={ex.listingImage}
                    alt={ex.listingTitle}
                    className="h-24 w-20 shrink-0 rounded-[8px] object-cover"
                  />
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/exchanges/${ex.id}`}
                        className="font-heading text-lg font-medium text-ink hover:text-primary"
                      >
                        {ex.listingTitle}
                      </Link>
                      <StatusBadge status={ex.status} />
                    </div>
                    <p className="text-xs text-muted">
                      {ex.sellerName} → {ex.buyerName} •{" "}
                      {ex.kind === "bid" ? `${ex.amount} tok escrow` : "Direct swap"}
                    </p>
                    {ex.autoConfirmHoursLeft !== null && ex.autoConfirmHoursLeft > 0 ? (
                      <p className="inline-flex items-center gap-1 text-xs font-medium text-primary tabular-nums">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        Auto-confirms in {ex.autoConfirmHoursLeft}h
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  {ex.kind === "bid" ? (
                    <TokenTag amount={ex.amount} variant="compact" />
                  ) : (
                    <Badge variant="sage">Swap</Badge>
                  )}
                  <Button variant="secondary" size="sm" asChild>
                    <Link href={`/exchanges/${ex.id}`}>
                      Open timeline
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <StitchedDivider label="Your open offers" />

      <section className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3 rounded-[10px] border border-line bg-surface p-5">
          <h3 className="font-heading text-lg font-medium text-ink">
            Active outgoing bids ({activeBids.length})
          </h3>
          {activeBids.length === 0 ? (
            <p className="text-xs text-muted">No active bids right now.</p>
          ) : (
            <ul className="space-y-2.5">
              {activeBids.map((bid) => (
                <li
                  key={bid.id}
                  className="flex items-center justify-between rounded-[8px] border border-line bg-paper p-3 text-sm"
                >
                  <div>
                    <Link
                      href={`/listing/${bid.listingId}`}
                      className="font-medium text-ink hover:text-primary"
                    >
                      Listing #{bid.listingId}
                    </Link>
                    <p className="text-xs text-muted tabular-nums">
                      Expires in {bid.expiresAtHours}h
                    </p>
                  </div>
                  <TokenTag amount={bid.amount} variant="held" />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-3 rounded-[10px] border border-line bg-surface p-5">
          <h3 className="font-heading text-lg font-medium text-ink">
            Outgoing swap proposals ({pendingSwaps.length})
          </h3>
          {pendingSwaps.length === 0 ? (
            <p className="text-xs text-muted">No open swap offers right now.</p>
          ) : (
            <ul className="space-y-2.5">
              {pendingSwaps.map((swap) => (
                <li
                  key={swap.id}
                  className="flex items-center justify-between rounded-[8px] border border-line bg-paper p-3 text-sm"
                >
                  <div>
                    <Link
                      href={`/listing/${swap.listingId}`}
                      className="font-medium text-ink hover:text-primary"
                    >
                      Offered {swap.offeredListingTitle}
                    </Link>
                    <p className="text-xs text-muted">{swap.createdAt}</p>
                  </div>
                  <StatusBadge status={swap.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
