export const STORE_CURRENCY = "USD";
export const FREE_SHIPPING_THRESHOLD = 150;

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: STORE_CURRENCY,
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount);
}

export function formatShortId(id: string, visibleLength = 10): string {
  if (!id) return "—";
  if (id.length <= visibleLength) return id;
  return `${id.slice(0, visibleLength)}…`;
}
