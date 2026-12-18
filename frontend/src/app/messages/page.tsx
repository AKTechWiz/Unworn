"use client";

import * as React from "react";
import Link from "next/link";
import { Send } from "lucide-react";

import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePreviewStore } from "@/lib/mocks/store";
import { cn } from "@/lib/utils";

export default function MessagesPage() {
  const { conversations, sendMessage } = usePreviewStore();
  const [selectedId, setSelectedId] = React.useState(conversations[0]?.id ?? "");
  const [draft, setDraft] = React.useState("");

  const activeConv =
    conversations.find((c) => c.id === selectedId) ?? conversations[0];

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!activeConv || !draft.trim()) return;
    sendMessage(activeConv.id, draft);
    setDraft("");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Handover coordination"
        title="Messages"
        description="Coordinate safe public meetups or tracked local dispatch for accepted bids and swaps."
        action={<Badge variant="outline">Preview</Badge>}
      />

      <div className="grid min-h-[520px] overflow-hidden rounded-[10px] border border-line bg-surface md:grid-cols-12">
        {/* Thread list */}
        <aside
          aria-label="Conversations"
          className="border-b border-line md:col-span-4 md:border-b-0 md:border-r"
        >
          <div className="border-b border-line px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted">
            Active threads ({conversations.length})
          </div>
          <ul className="divide-y divide-line">
            {conversations.map((conv) => {
              const selected = activeConv?.id === conv.id;
              return (
                <li key={conv.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(conv.id)}
                    className={cn(
                      "flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors cursor-pointer",
                      selected ? "bg-paper" : "hover:bg-paper/60"
                    )}
                  >
                    <img
                      src={conv.listingImage}
                      alt={conv.listingTitle}
                      className="h-12 w-10 shrink-0 rounded-[6px] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-medium text-ink">
                          {conv.peerName}
                        </span>
                        {conv.unread > 0 ? (
                          <Badge variant="terracotta">{conv.unread}</Badge>
                        ) : null}
                      </div>
                      <p className="truncate text-xs text-muted">{conv.listingTitle}</p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Active thread */}
        <section className="flex flex-col md:col-span-8">
          {activeConv ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
                <div>
                  <p className="font-heading text-lg font-medium text-ink">
                    {activeConv.peerName}
                  </p>
                  <p className="text-xs text-muted">
                    {activeConv.listingTitle} • {activeConv.exchangeStatus}
                  </p>
                </div>
                <Button variant="secondary" size="sm" asChild>
                  <Link href={`/listing/${activeConv.listingId}`}>View listing</Link>
                </Button>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto p-5">
                {activeConv.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={
                      msg.sender === "me"
                        ? "ml-auto max-w-[78%] rounded-[10px] bg-primary px-4 py-2.5 text-sm text-primary-foreground"
                        : "mr-auto max-w-[78%] rounded-[10px] border border-line bg-paper px-4 py-2.5 text-sm text-ink"
                    }
                  >
                    <p>{msg.text}</p>
                    <p className="mt-1 text-[11px] opacity-75">{msg.timestamp}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSend} className="flex gap-2 border-t border-line p-4">
                <Input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a message..."
                  aria-label="Message text"
                />
                <Button type="submit">
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Send
                </Button>
              </form>
            </>
          ) : null}
        </section>
      </div>
    </div>
  );
}
