"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ArrowLeftRight, Bookmark, Coins, Heart, RotateCcw, X } from "lucide-react";

import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { TokenTag } from "@/components/TokenTag";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { usePreviewStore } from "@/lib/mocks/store";

export default function SwipePage() {
  const router = useRouter();
  const { toast } = useToast();
  const { listings, toggleLike, toggleSave } = usePreviewStore();

  const deck = React.useMemo(
    () => listings.filter((item) => item.status === "published"),
    [listings]
  );

  const [index, setIndex] = React.useState(0);
  const current = deck[index];

  const handleAction = React.useCallback(
    (action: "pass" | "like" | "save" | "inspect") => {
      if (!current) return;
      if (action === "like") {
        if (!current.liked) toggleLike(current.id);
        toast({ title: `Liked ${current.title}`, variant: "success" });
        setIndex((i) => i + 1);
      } else if (action === "save") {
        if (!current.saved) toggleSave(current.id);
        toast({ title: `Saved ${current.title} to wishlist`, variant: "success" });
        setIndex((i) => i + 1);
      } else if (action === "pass") {
        setIndex((i) => i + 1);
      } else if (action === "inspect") {
        router.push(`/listing/${current.id}`);
      }
    },
    [current, router, toast, toggleLike, toggleSave]
  );

  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handleAction("pass");
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleAction("like");
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        handleAction("save");
      } else if (e.key === "Enter" && current) {
        e.preventDefault();
        handleAction("inspect");
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [current, handleAction]);

  function onDragEnd(_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    if (info.offset.x > 90) {
      handleAction("like");
    } else if (info.offset.x < -90) {
      handleAction("pass");
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <PageHeader
        eyebrow="Quick rack discovery"
        title="Swipe mode"
        description="Drag or use arrow keys: Left to pass, Right to like, Up to save, Enter to bid or swap."
        action={<Badge variant="outline">Preview data</Badge>}
      />

      {!current ? (
        <EmptyState
          title="You have reached the end of the rack"
          description="Start from the top or head to Browse to filter by exact size and category."
          action={
            <div className="flex gap-3">
              <Button onClick={() => setIndex(0)}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Restart stack
              </Button>
              <Button variant="secondary" asChild>
                <Link href="/browse">Browse all</Link>
              </Button>
            </div>
          }
        />
      ) : (
        <div className="space-y-5">
          <div className="relative h-[500px] w-full">
            <AnimatePresence mode="popLayout">
              <motion.article
                key={current.id}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                onDragEnd={onDragEnd}
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, x: 180, rotate: 8 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="flex h-full cursor-grab flex-col overflow-hidden rounded-[10px] border border-line bg-surface active:cursor-grabbing"
              >
                <div className="relative flex-1 overflow-hidden bg-paper">
                  <img
                    src={current.imageUrl}
                    alt={current.imageAlt}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute left-3 top-3 flex gap-1.5">
                    {current.mutualMatch ? (
                      <Badge variant="terracotta" className="bg-surface/95">
                        Mutual match
                      </Badge>
                    ) : null}
                    <Badge variant="outline" className="bg-surface/95">
                      Size {current.size}
                    </Badge>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-line p-4">
                  <div className="min-w-0">
                    <h2 className="truncate font-heading text-xl font-medium text-ink">
                      {current.title}
                    </h2>
                    <p className="text-xs text-muted">
                      {current.sellerName} • {current.city}
                    </p>
                  </div>
                  {current.highestBidOrStart !== null ? (
                    <TokenTag amount={current.highestBidOrStart} />
                  ) : (
                    <Badge variant="sage">Swap open</Badge>
                  )}
                </div>
              </motion.article>
            </AnimatePresence>
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            <Button
              variant="secondary"
              onClick={() => handleAction("pass")}
              aria-label="Pass garment"
            >
              <X className="h-4 w-4 text-muted" aria-hidden="true" />
              Pass
            </Button>
            <Button
              variant="secondary"
              onClick={() => handleAction("save")}
              aria-label="Save to wishlist"
            >
              <Bookmark className="h-4 w-4 text-primary" aria-hidden="true" />
              Save
            </Button>
            <Button
              variant="accent"
              onClick={() => handleAction("like")}
              aria-label="Like garment"
            >
              <Heart className="h-4 w-4" aria-hidden="true" />
              Like
            </Button>
            <Button
              onClick={() => handleAction("inspect")}
              aria-label="Open listing to bid or swap"
            >
              {current.acceptsBids ? (
                <Coins className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
              )}
              Offer
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
