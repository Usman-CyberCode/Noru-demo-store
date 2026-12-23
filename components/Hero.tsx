import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/Icons";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-surface">
      <div className="relative mx-auto min-h-[540px] max-w-7xl lg:min-h-[620px]">
        <Image
          src="/images/hero-editorial.jpg"
          alt="Minimalist everyday design objects arranged on a sunlit travertine table"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* Soft gradient scrim for high-contrast typography without muddying photography */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#f7f5f0]/95 via-[#f7f5f0]/75 to-[#f7f5f0]/10 sm:from-[#f7f5f0]/92 sm:via-[#f7f5f0]/62 sm:to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 flex min-h-[540px] flex-col justify-center px-6 py-16 sm:px-10 lg:min-h-[620px] lg:max-w-xl lg:px-12">
          <p className="animate-rise-in text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
            Autumn / Winter Edition
          </p>

          <h1 className="animate-rise-in mt-4 text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-foreground sm:text-5xl lg:text-[56px]">
            Quiet objects for considered spaces.
          </h1>

          <p className="animate-rise-in-delay mt-5 max-w-md text-[15px] leading-relaxed text-foreground/75 sm:text-base">
            Precision audio, tactile workspace tools, and small-batch stoneware
            designed to outlast trends.
          </p>

          <div className="animate-rise-in-delay mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/products"
              className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-foreground px-7 text-sm font-medium text-white transition-all hover:bg-accent"
            >
              <span>Shop Collection</span>
              <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <a
              href="#featured-catalog"
              className="inline-flex h-12 items-center rounded-full border border-foreground/20 bg-white/75 px-6 text-sm font-medium text-foreground backdrop-blur-sm transition-colors hover:border-foreground hover:bg-white"
            >
              Explore Bestsellers
            </a>
          </div>

          <div className="animate-rise-in-delay mt-10 flex items-center gap-6 border-t border-foreground/10 pt-5 text-xs text-muted">
            <div>
              <span className="block text-sm font-semibold text-foreground">8</span>
              <span>Curated Objects</span>
            </div>
            <div className="h-6 w-px bg-foreground/10" aria-hidden="true" />
            <div>
              <span className="block text-sm font-semibold text-foreground">2-Year</span>
              <span>Hardware Warranty</span>
            </div>
            <div className="h-6 w-px bg-foreground/10" aria-hidden="true" />
            <div>
              <span className="block text-sm font-semibold text-foreground">40+</span>
              <span>Countries Shipped</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
