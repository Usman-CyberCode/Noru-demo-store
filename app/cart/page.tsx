import type { Metadata } from "next";
import { CartPageView } from "@/components/CartPageView";

export const metadata: Metadata = {
  title: "Shopping Cart",
  description:
    "Review items in your shopping bag, adjust quantities, and inspect your persistent cart and session identifiers.",
};

export default function CartPage() {
  return <CartPageView />;
}
