export type ProductCategory = "Audio" | "Workspace" | "Home";

export interface ProductVariant {
  id: string;
  name: string;
  colorHex: string;
  sku: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  price: number;
  compareAtPrice?: number;
  description: string;
  details: string[];
  specs: ProductSpec[];
  variants: ProductVariant[];
  image: string;
  imageAlt: string;
  gallery?: {
    src: string;
    alt: string;
  }[];
  badge?: "New" | "Bestseller" | "Limited";
  inStock: boolean;
  rating: number;
  reviewCount: number;
  featured?: boolean;
}
