"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/context/CartContext";
import { BagIcon, CloseIcon, MenuIcon } from "@/components/Icons";

const NAV_LINKS = [
  { href: "/products", label: "Shop All" },
  { href: "/products?category=Audio", label: "Audio" },
  { href: "/products?category=Workspace", label: "Workspace" },
  { href: "/products?category=Home", label: "Home" },
];

export function Navbar() {
  const pathname = usePathname();
  const { itemCount, isHydrated, openCart } = useCart();
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const mobileMenuOpen = menuOpenPath === pathname;

  const openMobileMenu = () => setMenuOpenPath(pathname);
  const closeMobileMenu = () => setMenuOpenPath(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <div className="bg-foreground text-white">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-center px-4 text-[11px] font-medium tracking-[0.04em] sm:px-6 lg:px-8">
          <span>Complimentary express shipping on orders over $150 · 30-day home trial</span>
        </div>
      </div>

      <header
        className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
          scrolled
            ? "border-border bg-white/95 backdrop-blur-md"
            : "border-border/70 bg-white/90 backdrop-blur-sm"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 lg:gap-0">
            <button
              type="button"
              onClick={openMobileMenu}
              className="-ml-2 inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface lg:hidden"
              aria-label="Open navigation menu"
            >
              <MenuIcon className="h-5 w-5" />
            </button>

            <Link
              href="/"
              className="flex items-center gap-2 text-lg font-semibold tracking-[0.14em] text-foreground transition-opacity hover:opacity-75"
            >
              <span className="inline-block h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
              <span>NORU</span>
            </Link>
          </div>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-8 lg:flex"
          >
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === "/products"
                  ? pathname === "/products"
                  : false;
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`relative text-[13px] font-medium tracking-[0.01em] transition-colors ${
                    isActive
                      ? "text-foreground"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/cart"
              className="hidden text-[13px] font-medium text-muted transition-colors hover:text-foreground sm:inline-block"
            >
              Cart
            </Link>

            <button
              type="button"
              onClick={openCart}
              className="relative inline-flex h-10 items-center gap-2 rounded-full border border-border bg-white px-3.5 text-[13px] font-medium text-foreground transition-all hover:border-foreground hover:bg-surface"
              aria-label={`Open shopping bag${isHydrated ? `, ${itemCount} items` : ""}`}
            >
              <BagIcon className="h-4 w-4" />
              <span className="tabular-nums">
                {isHydrated ? itemCount : 0}
              </span>
            </button>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <button
            type="button"
            className="animate-fade-in fixed inset-0 bg-foreground/30 backdrop-blur-[2px]"
            onClick={closeMobileMenu}
            aria-label="Close navigation menu"
          />
          <div className="animate-fade-in relative flex h-full w-full max-w-xs flex-col bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <Link
                href="/"
                onClick={closeMobileMenu}
                className="flex items-center gap-2 text-base font-semibold tracking-[0.14em] text-foreground"
              >
                <span className="inline-block h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                <span>NORU</span>
              </Link>
              <button
                type="button"
                onClick={closeMobileMenu}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-foreground hover:bg-surface"
                aria-label="Close navigation menu"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <nav className="mt-6 flex flex-col gap-1" aria-label="Mobile links">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={closeMobileMenu}
                  className="rounded-lg px-3 py-3 text-base font-medium text-foreground transition-colors hover:bg-surface"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/cart"
                onClick={closeMobileMenu}
                className="mt-2 rounded-lg border-t border-border px-3 pt-4 pb-3 text-base font-medium text-foreground transition-colors hover:bg-surface"
              >
                View Cart ({isHydrated ? itemCount : 0})
              </Link>
            </nav>

            <div className="mt-auto border-t border-border pt-4 text-xs text-muted">
              <p className="font-medium text-foreground">Noru Studio Storefront</p>
              <p className="mt-1">Phase 1 Demo Catalog · Prices in USD</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
