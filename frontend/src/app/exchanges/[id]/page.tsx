"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertTriangle, ArrowLeft, CheckCircle2, Clock, Send, Shield } from "lucide-react";

import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { StepTimeline, type TimelineStep } from "@/components/StepTimeline";
import { TokenTag } from "@/components/TokenTag";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { usePreviewStore } from "@/lib/mocks/store";

export default function ExchangeDetailPage() {
  const params = useParams<{ id: string }>();
  const { toast } = useToast();
  const {
    exchanges,
    conversations,
    confirmExchangeHandover,
    requestExchangeReturn,
    openExchangeDispute,
    sendMessage,
  } = usePreviewStore();

  const exchange = exchanges.find((ex) => ex.id === params.id);
  const [returnReason, setReturnReason] = React.useState("");
  const [disputeReason, setDisputeReason] = React.useState("");
  const [returnOpen, setReturnOpen] = React.useState(false);
  const [disputeOpen, setDisputeOpen] = React.useState(false);
  const [chatInput, setChatInput] = React.useState("");

  if (!exchange) {
    return (
      <EmptyState
        title="Exchange not found"
        description="This exchange ID does not exist in your active or past exchanges."
        action={
          <Button asChild>
            <Link href="/exchanges">Back to exchanges</Link>
          </Button>
        }
      />
    );
  }

  const chat = conversations[0];

  const steps: TimelineStep[] = [
    {
      id: "accepted",
      label: "Accepted",
      detail:
        exchange.kind === "bid"
          ? `${exchange.amount} tokens held in escrow`
          : "Swap confirmed",
      status: "complete",
    },
    {
      id: "handover",
      label: "Handover arranged",
      detail: exchange.sellerConfirmed ? "Seller confirmed handover" : "Waiting on seller",
      status: exchange.sellerConfirmed ? "complete" : "current",
    },
    {
      id: "confirmed",
      label: "Receipt confirmed",
      detail: exchange.buyerConfirmed
        ? "Buyer confirmed receipt"
        : exchange.autoConfirmHoursLeft
          ? `Auto-confirms in ${exchange.autoConfirmHoursLeft}h`
          : "Waiting on buyer",
      status:
        exchange.buyerConfirmed && exchange.sellerConfirmed
          ? "complete"
          : exchange.sellerConfirmed || exchange.buyerConfirmed
            ? "current"
            : "upcoming",
    },
    {
      id: "return_window",
      label: "48h return window",
      detail:
        exchange.status === "disputed"
          ? "Frozen by dispute"
          : exchange.status === "return_requested"
            ? "Return requested — escrow frozen"
            : exchange.returnWindowHoursLeft !== null
              ? `${exchange.returnWindowHoursLeft}h left in window`
              : "Starts once both confirm",
      status:
        exchange.status === "disputed" || exchange.status === "return_requested"
          ? "blocked"
          : exchange.escrowReleased
            ? "complete"
            : exchange.status === "completed"
              ? "current"
              : "upcoming",
    },
    {
      id: "released",
      label: "Tokens released",
      detail: exchange.escrowReleased
        ? "Settled & garment passport stamped"
        : "Releases after 48h window",
      status: exchange.escrowReleased ? "complete" : "upcoming",
    },
  ];

  const userCanConfirm =
    (exchange.buyerId === "current-user" && !exchange.buyerConfirmed) ||
    (exchange.sellerId === "current-user" && !exchange.sellerConfirmed);

  function handleConfirm() {
    if (!exchange) return;
    confirmExchangeHandover(exchange.id);
    toast({
      title: "Confirmation recorded",
      description: "48-hour return window is now active (use Dev clock to test escrow release).",
      variant: "success",
    });
  }

  function handleReturnSubmit() {
    if (!exchange || !returnReason.trim()) return;
    requestExchangeReturn(exchange.id, returnReason);
    setReturnOpen(false);
    setReturnReason("");
    toast({
      title: "Return requested",
      description: "Escrow release has been frozen.",
      variant: "warning",
    });
  }

  function handleDisputeSubmit() {
    if (!exchange || !disputeReason.trim()) return;
    openExchangeDispute(exchange.id, disputeReason);
    setDisputeOpen(false);
    setDisputeReason("");
    toast({
      title: "Dispute opened",
      description: "An admin will review handover evidence and chat logs.",
      variant: "destructive",
    });
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/exchanges">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All exchanges
          </Link>
        </Button>
        <div className="flex items-center gap-2">
          <StatusBadge status={exchange.status} />
          <Badge variant="outline">Preview data</Badge>
        </div>
      </div>

      <PageHeader
        eyebrow={`Exchange #${exchange.id.toUpperCase()}`}
        title={exchange.listingTitle}
        description={`${exchange.sellerName} → ${exchange.buyerName}`}
        action={
          exchange.kind === "bid" ? (
            <TokenTag amount={exchange.amount} />
          ) : (
            <Badge variant="sage">Direct swap</Badge>
          )
        }
      />

      {/* Step Timeline */}
      <section className="rounded-[10px] border border-line bg-surface p-6">
        <StepTimeline steps={steps} />
      </section>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Controls & Safety */}
        <div className="space-y-5 lg:col-span-7">
          <section className="space-y-4 rounded-[10px] border border-line bg-surface p-6">
            <h2 className="font-heading text-xl font-medium text-ink">Actions &amp; timers</h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[10px] border border-line bg-paper p-3.5 text-xs">
                <p className="text-muted">Auto-confirm timer</p>
                <p className="mt-1 flex items-center gap-1.5 font-semibold text-ink tabular-nums">
                  <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
                  {exchange.autoConfirmHoursLeft !== null
                    ? `${exchange.autoConfirmHoursLeft} hours remaining`
                    : "Pending first confirmation"}
                </p>
              </div>
              <div className="rounded-[10px] border border-line bg-paper p-3.5 text-xs">
                <p className="text-muted">48h return window</p>
                <p className="mt-1 flex items-center gap-1.5 font-semibold text-ink tabular-nums">
                  <Clock className="h-4 w-4 text-token-gold" aria-hidden="true" />
                  {exchange.returnWindowHoursLeft !== null
                    ? `${exchange.returnWindowHoursLeft} hours remaining`
                    : "Opens after both confirm"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              {userCanConfirm && exchange.status !== "disputed" ? (
                <Button onClick={handleConfirm}>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Confirm receipt
                </Button>
              ) : null}

              {exchange.status === "completed" && !exchange.escrowReleased ? (
                <Dialog open={returnOpen} onOpenChange={setReturnOpen}>
                  <DialogTrigger asChild>
                    <Button variant="secondary">Request return</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Request a return within 48h window</DialogTitle>
                      <DialogDescription>
                        Requesting a return freezes token release until the return is resolved.
                      </DialogDescription>
                    </DialogHeader>
                    <textarea
                      rows={3}
                      value={returnReason}
                      onChange={(e) => setReturnReason(e.target.value)}
                      placeholder="Describe the issue (e.g. undisclosed stain or wrong size)."
                      className="w-full rounded-[10px] border border-line bg-paper p-3 text-sm text-ink"
                    />
                    <DialogFooter>
                      <Button variant="secondary" onClick={() => setReturnOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleReturnSubmit} disabled={!returnReason.trim()}>
                        Freeze escrow &amp; request return
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              ) : null}

              {exchange.status !== "disputed" && !exchange.escrowReleased ? (
                <Dialog open={disputeOpen} onOpenChange={setDisputeOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline">
                      <AlertTriangle className="h-4 w-4 text-danger" aria-hidden="true" />
                      Open dispute
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Open a formal dispute</DialogTitle>
                      <DialogDescription>
                        Escrow stays frozen and handover evidence + chat logs are packaged for
                        review.
                      </DialogDescription>
                    </DialogHeader>
                    <textarea
                      rows={3}
                      value={disputeReason}
                      onChange={(e) => setDisputeReason(e.target.value)}
                      placeholder="Explain what went wrong..."
                      className="w-full rounded-[10px] border border-line bg-paper p-3 text-sm text-ink"
                    />
                    <DialogFooter>
                      <Button variant="secondary" onClick={() => setDisputeOpen(false)}>
                        Cancel
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={handleDisputeSubmit}
                        disabled={!disputeReason.trim()}
                      >
                        Submit dispute
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              ) : null}
            </div>
          </section>

          <section className="rounded-[10px] border border-primary/20 bg-sage p-5 text-sm text-primary">
            <div className="flex items-center gap-2 font-medium">
              <Shield className="h-4 w-4" aria-hidden="true" />
              <span>Handover safety tips</span>
            </div>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-primary/90">
              <li>Meet in well-lit public places or use tracked local couriers.</li>
              <li>Inspect seams, buttons, and fabric before tapping Confirm receipt.</li>
              <li>Use the 48-hour return window if the garment differs from its photos.</li>
            </ul>
          </section>
        </div>

        {/* Mock handover chat side panel */}
        <aside className="flex flex-col rounded-[10px] border border-line bg-surface lg:col-span-5">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <div>
              <h2 className="font-heading text-base font-medium text-ink">
                Handover messages
              </h2>
              <p className="text-xs text-muted">With {exchange.sellerName}</p>
            </div>
            <Badge variant="outline">Preview</Badge>
          </div>

          <div className="flex-1 space-y-3 p-4">
            {chat.messages.map((msg) => (
              <div
                key={msg.id}
                className={
                  msg.sender === "me"
                    ? "ml-auto max-w-[85%] rounded-[10px] bg-primary px-3.5 py-2 text-xs text-primary-foreground"
                    : "mr-auto max-w-[85%] rounded-[10px] border border-line bg-paper px-3.5 py-2 text-xs text-ink"
                }
              >
                <p>{msg.text}</p>
                <p className="mt-1 text-[10px] opacity-75">{msg.timestamp}</p>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(chat.id, chatInput);
              setChatInput("");
            }}
            className="flex gap-2 border-t border-line p-3"
          >
            <Input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Coordinate pickup time..."
              aria-label="Send handover message"
              className="h-10"
            />
            <Button type="submit" size="icon" aria-label="Send message">
              <Send className="h-4 w-4" aria-hidden="true" />
            </Button>
          </form>
        </aside>
      </div>
    </div>
  );
}
