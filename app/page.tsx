import { getAllProducts } from "@/data/products";
import { Hero } from "@/components/Hero";
import { CategoryShowcase } from "@/components/CategoryShowcase";
import { ProductCatalog } from "@/components/ProductCatalog";
import { EditorialSection } from "@/components/EditorialSection";

export default function HomePage() {
  const products = getAllProducts();

  return (
    <>
      <Hero />
      <CategoryShowcase />

      <section
        id="featured-catalog"
        className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
      >
        <ProductCatalog
          products={products}
          heading="The Collection"
          subheading="Precision tools and everyday pieces, stocked and ready to ship."
          showSearch={true}
        />
      </section>

      <EditorialSection />
    </>
  );
}
