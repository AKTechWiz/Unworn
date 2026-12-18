import * as React from "react";

import { Footer } from "@/components/shell/Footer";
import { MobileBottomNav } from "@/components/shell/MobileBottomNav";
import { TopNav } from "@/components/shell/TopNav";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[10px] focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Skip to main content
      </a>
      <TopNav />
      <main
        id="main-content"
        className="mx-auto w-full max-w-[1200px] flex-1 px-4 pb-24 pt-8 sm:px-6 md:pb-16"
      >
        {children}
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}
