"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Layers, Package, PlusCircle, User } from "lucide-react";

import { useMe } from "@/lib/api/hooks";
import { cn } from "@/lib/utils";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { data: me } = useMe();

  const items = [
    { href: "/browse", label: "Browse", icon: Compass },
    { href: "/swipe", label: "Swipe", icon: Layers },
    { href: "/sell", label: "Sell", icon: PlusCircle },
    { href: "/exchanges", label: "Exchanges", icon: Package },
    { href: me ? "/me" : "/login", label: me ? "Me" : "Sign in", icon: User },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xs md:hidden"
    >
      <ul className="grid h-16 grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <li key={item.label} className="flex">
              <Link
                href={item.href}
                className={cn(
                  "flex min-h-[44px] w-full flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
                  active ? "text-primary" : "text-muted hover:text-ink"
                )}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.2 : 1.75} aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
