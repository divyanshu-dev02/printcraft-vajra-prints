import { describe, expect, it } from "vitest";
import { calculateQuote, canAdvance, orderInput } from "./index";

describe("catalog quoting", () => {
  it("quotes in paise and applies volume and delivery rules", () => {
    expect(calculateQuote("visiting", 100)).toEqual({
      unitPaise: 428,
      subtotalPaise: 42800,
      estimatedTaxPaise: 7704,
      shippingPaise: 12000,
      totalPaise: 62504,
    });
    expect(calculateQuote("visiting", 1000).shippingPaise).toBe(0);
  });
  it("rejects invalid quantities and client-supplied prices", () => {
    expect(() => calculateQuote("box", 24)).toThrow(RangeError);
    expect(
      orderInput.safeParse({
        sku: "box",
        quantity: 25,
        email: "test@example.com",
        unitPaise: 1,
      }).success,
    ).toBe(false);
  });
});

it("permits only legal order transitions", () => {
  expect(canAdvance("PLACED", "PAID")).toBe(true);
  expect(canAdvance("PLACED", "SHIPPED")).toBe(false);
  expect(canAdvance("SHIPPED", "PAID")).toBe(false);
});
