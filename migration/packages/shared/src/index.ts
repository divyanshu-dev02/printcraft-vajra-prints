import { z } from "zod";

export const workflow = [
  "PLACED",
  "PAID",
  "PROOFING",
  "PRINTING",
  "SHIPPED",
] as const;
export const statusSchema = z.enum(workflow);
export type OrderStatus = z.infer<typeof statusSchema>;

export function canAdvance(from: OrderStatus, to: OrderStatus): boolean {
  return workflow.indexOf(to) === workflow.indexOf(from) + 1;
}

export const catalog = {
  visiting: { name: "Visiting cards", minimum: 100, unitPaise: 450 },
  wedding: { name: "Wedding cards", minimum: 50, unitPaise: 3600 },
  box: { name: "Rigid packaging", minimum: 25, unitPaise: 6000 },
} as const;

export const orderInput = z
  .object({
    sku: z.enum(["visiting", "wedding", "box"]),
    quantity: z.number().int().min(1).max(2500),
    email: z.string().email().max(254),
  })
  .strict();

export type OrderInput = z.infer<typeof orderInput>;

export function calculateQuote(sku: OrderInput["sku"], quantity: number) {
  const item = catalog[sku];
  if (
    !Number.isInteger(quantity) ||
    quantity < item.minimum ||
    quantity > 2500
  ) {
    throw new RangeError(`Quantity must be between ${item.minimum} and 2500.`);
  }
  const discount =
    quantity >= 1000
      ? 25
      : quantity >= 500
        ? 18
        : quantity >= 250
          ? 10
          : quantity >= 100
            ? 5
            : 0;
  const unitPaise = Math.round((item.unitPaise * (100 - discount)) / 100);
  const subtotalPaise = unitPaise * quantity;
  const estimatedTaxPaise = Math.round((subtotalPaise * 18) / 100);
  const shippingPaise = subtotalPaise >= 200000 ? 0 : 12000;
  return {
    unitPaise,
    subtotalPaise,
    estimatedTaxPaise,
    shippingPaise,
    totalPaise: subtotalPaise + estimatedTaxPaise + shippingPaise,
  };
}
