import type { Metadata } from "next";
import { Fraunces, Instrument_Sans } from "next/font/google";

import { Providers } from "@/components/providers";
import { AppShell } from "@/components/shell/AppShell";
import "@/app/globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Unworn — Secondhand Fashion Exchange",
    template: "%s | Unworn",
  },
  description:
    "A calm, token-based secondhand fashion exchange with escrow protection and garment lineage passports.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${instrumentSans.variable}`}>
      <body className="antialiased">
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
