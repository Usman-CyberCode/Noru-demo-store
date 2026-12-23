import type { Metadata } from "next";
import { CheckoutView } from "@/components/CheckoutView";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Simulated checkout flow and local abandoned cart event tracking for the NORU demo storefront.",
};

export default function CheckoutPage() {
  return <CheckoutView />;
}
