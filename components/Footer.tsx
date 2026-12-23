import Link from "next/link";

const SHOP_LINKS = [
  { href: "/products", label: "All Objects" },
  { href: "/products?category=Audio", label: "Audio" },
  { href: "/products?category=Workspace", label: "Workspace" },
  { href: "/products?category=Home", label: "Home" },
];

const INFO_LINKS = [
  { href: "/cart", label: "Shopping Bag" },
  { href: "/checkout", label: "Simulated Checkout" },
  { href: "/products/solis-anc-headphones", label: "Solis Headphones" },
  { href: "/products/forma-task-lamp", label: "Forma Task Lamp" },
  { href: "/products/vessel-stoneware-pitcher", label: "Vessel Pitcher" },
];

export function Footer() {
  return (
    <footer className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-lg font-semibold tracking-[0.14em] text-foreground"
            >
              <span className="inline-block h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
              <span>NORU</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              Contemporary everyday objects crafted for calm, durable living.
              Interactive demo storefront built for customer shopping journey
              simulation.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground">
              Collections
            </h3>
            <ul className="mt-4 space-y-2.5">
              {SHOP_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground">
              Storefront
            </h3>
            <ul className="mt-4 space-y-2.5">
              {INFO_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded-xl border border-border bg-surface-subtle p-4">
              <p className="text-xs font-medium text-foreground">
                Demo Environment — Phase 2
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Cart, checkout, and event history persist locally via browser
                storage. Simulated checkout records lifecycle events without real
                payments or external API calls.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <p>© 2026 Noru Studio. Demo storefront.</p>
          <p className="font-mono text-[11px] text-muted">
            Currency: USD · Local Persistence Enabled
          </p>
        </div>
      </div>
    </footer>
  );
}
