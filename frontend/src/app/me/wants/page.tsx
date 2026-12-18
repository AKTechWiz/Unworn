"use client";

import * as React from "react";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";

import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { apiClient, parseApiError } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

type WantItem = components["schemas"]["WantItemSchema"];

const CATEGORY_LABELS: Record<WantItem["category"], string> = {
  tops: "Tops & knitwear",
  bottoms: "Bottoms & denim",
  outerwear: "Outerwear",
  dresses_traditional: "Dresses & traditional",
};

export default function WantsPage() {
  const { toast } = useToast();
  const [items, setItems] = React.useState<WantItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  const [category, setCategory] = React.useState<WantItem["category"]>("outerwear");
  const [size, setSize] = React.useState("M");
  const [condition, setCondition] = React.useState<NonNullable<WantItem["condition"]> | "any">(
    "like_new"
  );

  React.useEffect(() => {
    let active = true;
    async function load() {
      try {
        const { data } = await apiClient.GET("/me/wants");
        if (active && data) {
          setItems(data.items);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  async function persist(nextItems: WantItem[]) {
    setSaving(true);
    try {
      const { data, error, response } = await apiClient.PUT("/me/wants", {
        body: { items: nextItems },
      });
      if (error || !data) {
        toast({
          title: "Could not save wants",
          description: parseApiError(response.status, error).message,
          variant: "destructive",
        });
        return;
      }
      setItems(data.items);
      toast({ title: "Wants list updated", variant: "success" });
    } finally {
      setSaving(false);
    }
  }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const trimmedSize = size.trim();
    if (!trimmedSize) return;
    const next: WantItem[] = [
      ...items,
      {
        category,
        size: trimmedSize,
        condition: condition === "any" ? null : condition,
      },
    ];
    void persist(next);
  }

  function handleRemove(index: number) {
    const next = items.filter((_, i) => i !== index);
    void persist(next);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader
        eyebrow="Mutual match preferences"
        title="Your wants list"
        description="When another member lists an item matching a row here and wants one of your active garments, Unworn highlights it as a mutual swap match."
        action={
          <Button variant="secondary" asChild>
            <Link href="/me">Back to profile</Link>
          </Button>
        }
      />

      <form
        onSubmit={handleAdd}
        className="grid gap-3 rounded-[10px] border border-line bg-surface p-5 sm:grid-cols-12 sm:items-end"
      >
        <div className="space-y-1.5 sm:col-span-4">
          <label htmlFor="want-cat" className="block text-xs font-medium text-ink">
            Category
          </label>
          <Select
            value={category}
            onValueChange={(v) => setCategory(v as WantItem["category"])}
          >
            <SelectTrigger id="want-cat">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
                <SelectItem key={val} value={val}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5 sm:col-span-3">
          <label htmlFor="want-size" className="block text-xs font-medium text-ink">
            Size
          </label>
          <Input
            id="want-size"
            value={size}
            onChange={(e) => setSize(e.target.value)}
            placeholder="M, S, 30..."
            required
          />
        </div>

        <div className="space-y-1.5 sm:col-span-3">
          <label htmlFor="want-cond" className="block text-xs font-medium text-ink">
            Min condition
          </label>
          <Select
            value={condition}
            onValueChange={(v) =>
              setCondition(v as NonNullable<WantItem["condition"]> | "any")
            }
          >
            <SelectTrigger id="want-cond">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any condition</SelectItem>
              <SelectItem value="new">New with tags</SelectItem>
              <SelectItem value="like_new">Like new</SelectItem>
              <SelectItem value="good">Good</SelectItem>
              <SelectItem value="fair">Fair</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="sm:col-span-2">
          <Button type="submit" className="w-full" disabled={saving}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add
          </Button>
        </div>
      </form>

      {loading ? (
        <p className="text-sm text-muted">Loading wants...</p>
      ) : items.length === 0 ? (
        <EmptyState
          title="No wants added yet"
          description="Add the categories and sizes you are looking for above to unlock terracotta mutual-match banners across the rack."
        />
      ) : (
        <ul className="divide-y divide-line rounded-[10px] border border-line bg-surface">
          {items.map((item, idx) => (
            <li
              key={`${item.category}-${item.size}-${idx}`}
              className="flex items-center justify-between gap-4 px-5 py-4"
            >
              <div className="space-y-0.5">
                <p className="text-sm font-medium text-ink">
                  {CATEGORY_LABELS[item.category]} • Size {item.size}
                </p>
                <p className="text-xs text-muted">
                  Condition: {item.condition ? item.condition.replace("_", " ") : "Any"}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove ${CATEGORY_LABELS[item.category]} size ${item.size}`}
                onClick={() => handleRemove(idx)}
                disabled={saving}
              >
                <Trash2 className="h-4 w-4 text-danger" aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
