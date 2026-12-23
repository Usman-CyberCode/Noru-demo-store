import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/Icons";

const COLLECTIONS = [
  {
    name: "Audio",
    count: "3 objects",
    description: "Headphones, acoustic speakers & earbuds",
    image: "/images/solis-headphones.jpg",
    alt: "Minimalist brushed aluminum over-ear headphones",
    href: "/products?category=Audio",
  },
  {
    name: "Workspace",
    count: "3 objects",
    description: "Task lighting, keyboards & archival paper",
    image: "/images/forma-lamp.jpg",
    alt: "Architectural matte black articulated task lamp",
    href: "/products?category=Workspace",
  },
  {
    name: "Home",
    count: "2 objects",
    description: "Wheel-thrown stoneware for daily rituals",
    image: "/images/vessel-pitcher.jpg",
    alt: "Speckled cream stoneware pitcher on travertine",
    href: "/products?category=Home",
  },
];

export function CategoryShowcase() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-16 pb-6 sm:px-6 lg:px-8 lg:pt-20">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
            Departments
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-3xl">
            Shop by Category
          </h2>
        </div>
        <Link
          href="/products"
          className="group hidden items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-muted sm:inline-flex"
        >
          <span>View all objects</span>
          <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {COLLECTIONS.map((collection) => (
          <Link
            key={collection.name}
            href={collection.href}
            className="group relative flex flex-col overflow-hidden rounded-2xl bg-surface"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden">
              <Image
                src={collection.image}
                alt={collection.alt}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-foreground/55 via-foreground/10 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute right-5 bottom-5 left-5 flex items-end justify-between text-white">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/80">
                    {collection.count}
                  </p>
                  <h3 className="mt-0.5 text-xl font-semibold tracking-tight">
                    {collection.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-white/85">
                    {collection.description}
                  </p>
                </div>
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/90 text-foreground transition-transform duration-200 group-hover:translate-x-0.5">
                  <ArrowRightIcon className="h-4 w-4" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
