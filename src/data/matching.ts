// Made-up documents and generic three-way matching rules, written for this site.

export const TAX_RATE = 0.18;
export const PRICE_TOLERANCE = 0.01; // 1% over the purchase order price
export const TAX_TOLERANCE = 1;

export const orderLines = [
  { item: "Hydraulic hose, 2 m", ordered: 40, price: 18 },
  { item: "Steel flange, 80 mm", ordered: 25, price: 32 },
  { item: "Safety gloves, pair", ordered: 100, price: 4 },
];

export type MatchInput = {
  received: number[];
  billed: number[];
  price: number[];
  tax: number;
};

export type Check = { label: string; ok: boolean; detail: string };

export type MatchResult = {
  checks: Check[];
  subtotal: number;
  total: number;
  matched: boolean;
};

export const money = (n: number) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function subtotalOf(billed: number[], price: number[]) {
  return billed.reduce((sum, qty, i) => sum + qty * price[i], 0);
}

export function match({ received, billed, price, tax }: MatchInput): MatchResult {
  const subtotal = subtotalOf(billed, price);
  const expectedTax = subtotal * TAX_RATE;

  const overBilled = orderLines.filter((_, i) => billed[i] > received[i]);
  const overPriced = orderLines.filter((l, i) => price[i] > l.price * (1 + PRICE_TOLERANCE) + 1e-9);
  const overReceived = orderLines.filter((l, i) => received[i] > l.ordered);
  const taxOk = Math.abs(tax - expectedTax) <= TAX_TOLERANCE;
  const names = (lines: typeof orderLines) => lines.map((l) => l.item).join("; ");

  const checks: Check[] = [
    {
      label: "Quantity billed against goods received",
      ok: overBilled.length === 0,
      detail: overBilled.length ? "Billed more than received: " + names(overBilled) : "Everything billed has arrived",
    },
    {
      label: "Unit price against the purchase order",
      ok: overPriced.length === 0,
      detail: overPriced.length ? "Priced above the order: " + names(overPriced) : "All within 1% of the order price",
    },
    {
      label: "Goods received against the order",
      ok: overReceived.length === 0,
      detail: overReceived.length ? "Received more than ordered: " + names(overReceived) : "No more than was ordered",
    },
    {
      label: "Tax on the invoice",
      ok: taxOk,
      detail: taxOk ? "18% of the subtotal" : "Expected " + money(expectedTax) + ", billed " + money(tax),
    },
  ];

  return { checks, subtotal, total: subtotal + tax, matched: checks.every((c) => c.ok) };
}

export function taxFor(billed: number[], price: number[]) {
  return Math.round(subtotalOf(billed, price) * TAX_RATE * 100) / 100;
}

const base = { received: [40, 25, 100], billed: [40, 25, 100], price: [18, 32, 4] };

export const scenarios: { name: string; input: MatchInput }[] = [
  { name: "Clean invoice", input: { ...base, tax: taxFor(base.billed, base.price) } },
  {
    name: "Price raised",
    input: { ...base, price: [18, 36, 4], tax: taxFor(base.billed, [18, 36, 4]) },
  },
  {
    name: "Short delivery",
    input: { ...base, received: [40, 20, 100], tax: taxFor(base.billed, base.price) },
  },
  { name: "Wrong tax", input: { ...base, tax: taxFor(base.billed, base.price) + 45 } },
];
