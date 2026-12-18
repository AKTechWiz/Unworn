import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2 sm:col-span-2">
            <Link href="/" className="font-heading text-2xl font-semibold text-ink">
              Unworn
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-muted">
              A calm, token-based secondhand wardrobe exchange. List garments you no longer
              reach for, earn tokens through fair escrow, and pass pieces along with a
              verifiable garment passport.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Marketplace
            </h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/browse" className="text-ink hover:text-primary">
                  Browse garments
                </Link>
              </li>
              <li>
                <Link href="/sell" className="text-ink hover:text-primary">
                  List an item
                </Link>
              </li>
              <li>
                <Link href="/wallet" className="text-ink hover:text-primary">
                  Token wallet
                </Link>
              </li>
              <li>
                <Link href="/exchanges" className="text-ink hover:text-primary">
                  Active exchanges
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Project &amp; Preview
            </h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/design" className="text-ink hover:text-primary">
                  Design system (/design)
                </Link>
              </li>
              <li>
                <Link href="/map" className="text-ink hover:text-primary">
                  Neighbourhood map
                </Link>
              </li>
              <li>
                <Link href="/messages" className="text-ink hover:text-primary">
                  Messages &amp; alerts
                </Link>
              </li>
              <li>
                <Link href="/notifications" className="text-ink hover:text-primary">
                  Notifications
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-ink hover:text-primary">
                  Admin console
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-dashed border-line pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>Unworn — Secondhand fashion exchange. Built with PostgreSQL escrow &amp; OpenAPI.</p>
          <p>Environmental figures shown across the app are range estimates, never certainties.</p>
        </div>
      </div>
    </footer>
  );
}
