"use client";

import Link from "next/link";
import { Droplets, Leaf, Repeat } from "lucide-react";

import { ImpactRibbon } from "@/components/ImpactRibbon";
import { PageHeader } from "@/components/PageHeader";
import { StitchedDivider } from "@/components/StitchedDivider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const CATEGORY_BREAKDOWN = [
  { label: "Outerwear", kgLow: 11.0, kgHigh: 21.5, pct: 48 },
  { label: "Tops & knitwear", kgLow: 8.3, kgHigh: 16.6, pct: 36 },
  { label: "Bottoms & denim", kgLow: 8.2, kgHigh: 15.6, pct: 35 },
];

export default function PersonalImpactPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Sustainability ledger"
        title="Your environmental impact"
        description="Estimated lifecycle savings across garments you listed, swapped, or kept in circulation. Always shown as conservative ranges."
        action={
          <div className="flex items-center gap-2">
            <Badge variant="outline">Preview estimate</Badge>
            <Button variant="secondary" asChild>
              <Link href="/browse">Keep circulating</Link>
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-[10px] border border-line bg-surface p-5">
          <Repeat className="h-5 w-5 text-primary" aria-hidden="true" />
          <p className="mt-3 font-heading text-3xl font-medium text-ink tabular-nums">3</p>
          <p className="text-xs text-muted">Garments circulated through your wardrobe</p>
        </div>

        <div className="rounded-[10px] border border-line bg-surface p-5">
          <Leaf className="h-5 w-5 text-success" aria-hidden="true" />
          <p className="mt-3 font-heading text-3xl font-medium text-ink tabular-nums">
            27.5–53.7 kg
          </p>
          <p className="text-xs text-muted">Estimated CO₂e avoided (range estimate)</p>
        </div>

        <div className="rounded-[10px] border border-line bg-surface p-5">
          <Droplets className="h-5 w-5 text-primary" aria-hidden="true" />
          <p className="mt-3 font-heading text-3xl font-medium text-ink tabular-nums">
            7,900–14,500 L
          </p>
          <p className="text-xs text-muted">Estimated water saved (range estimate)</p>
        </div>
      </div>

      <ImpactRibbon
        co2KgLow={27.5}
        co2KgHigh={53.7}
        waterLitersLow={7900}
        waterLitersHigh={14500}
        source="Placeholder LCA ranges — to be replaced with cited WRAP and Ellen MacArthur Foundation figures."
      />

      <StitchedDivider label="Breakdown by category" />

      <section className="space-y-4 rounded-[10px] border border-line bg-surface p-6">
        <h2 className="font-heading text-xl font-medium text-ink">
          Estimated CO₂e savings by category
        </h2>
        <div className="space-y-4">
          {CATEGORY_BREAKDOWN.map((row) => (
            <div key={row.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-ink">{row.label}</span>
                <span className="text-muted tabular-nums">
                  {row.kgLow}–{row.kgHigh} kg CO₂e
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-paper">
                <div
                  style={{ width: `${row.pct}%` }}
                  className="h-full rounded-full bg-primary"
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
