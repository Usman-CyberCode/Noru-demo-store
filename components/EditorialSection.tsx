import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon,
  GlobeIcon,
  RotateCcwIcon,
  ShieldCheckIcon,
  TruckIcon,
} from "@/components/Icons";

const GUARANTEES = [
  {
    icon: TruckIcon,
    title: "Express Worldwide Shipping",
    description: "Complimentary delivery on all orders over $150.",
  },
  {
    icon: RotateCcwIcon,
    title: "30-Day Home Trial",
    description: "Live with every piece in your space before deciding.",
  },
  {
    icon: ShieldCheckIcon,
    title: "2-Year Warranty",
    description: "Repair-first coverage on all audio and hardware objects.",
  },
  {
    icon: GlobeIcon,
    title: "Responsibly Crafted",
    description: "FSC-certified wood, recycled aluminum, and natural wool.",
  },
];

export function EditorialSection() {
  return (
    <>
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface lg:col-span-7">
            <Image
              src="/images/editorial-workbench.jpg"
              alt="Sunlit oak workbench styled with matte black desk lamp, aluminum keyboard, and ceramic coffee mug"
              fill
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover object-center"
            />
          </div>

          <div className="lg:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              Design Philosophy
            </p>
            <h2 className="mt-3 text-3xl font-semibold leading-[1.15] tracking-[-0.025em] text-foreground sm:text-4xl">
              Built to stay on your desk for a decade.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">
              We strip away decorative noise in favor of tactile materials,
              balanced proportions, and serviceable components. Every object in
              the Noru catalog is chosen to pair effortlessly across home and
              work environments.
            </p>
            <Link
              href="/products?category=Workspace"
              className="group mt-7 inline-flex items-center gap-2 border-b border-foreground pb-1 text-sm font-medium text-foreground transition-colors hover:border-muted hover:text-muted"
            >
              <span>Explore Workspace Essentials</span>
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-surface-subtle">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {GUARANTEES.map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex flex-col gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-white text-foreground">
                <Icon className="h-4 w-4" />
              </div>
              <h3 className="text-sm font-semibold text-foreground">{title}</h3>
              <p className="text-xs leading-relaxed text-muted">{description}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
