import Link from "next/link";
import { ArrowRightIcon } from "@/components/Icons";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
        404
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-foreground sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        The object or collection you&apos;re looking for may have moved or is no
        longer available.
      </p>
      <Link
        href="/products"
        className="mt-8 inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-6 text-sm font-medium text-white transition-colors hover:bg-accent"
      >
        <span>Return to Catalog</span>
        <ArrowRightIcon className="h-4 w-4" />
      </Link>
    </div>
  );
}
