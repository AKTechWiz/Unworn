"use client";

import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";

import { DevTimeTravel } from "@/components/DevTimeTravel";
import { Toaster } from "@/components/ui/toaster";
import { PreviewStoreProvider } from "@/lib/mocks/store";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <PreviewStoreProvider>
        <MotionConfig reducedMotion="user">
          {children}
          <DevTimeTravel />
          <Toaster />
        </MotionConfig>
      </PreviewStoreProvider>
    </QueryClientProvider>
  );
}
