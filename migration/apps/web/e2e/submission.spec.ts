import { expect, test } from "@playwright/test";

test("loads the migrated creative tools", async ({ page }) => {
  await page.goto("/editor");
  await expect(page.locator("canvas").first()).toBeAttached();
  await page.getByRole("button", { name: "Order Customized Batch" }).click();
  await page.getByRole("link", { name: "Artwork cart" }).click();
  await expect(
    page.getByRole("heading", { name: /Custom Bespoke/ }),
  ).toBeVisible();
  await page.getByRole("link", { name: "3D packaging" }).click();
  await expect(page.locator("canvas").first()).toBeAttached();
  await page.getByRole("link", { name: "Laser cutting" }).click();
  await expect(
    page.getByRole("heading", { name: /Sub-Millimeter Laser Cutting/ }),
  ).toBeVisible();
  await page.locator("input[type=file]").setInputFiles({
    name: "rectangle.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="100mm" height="50mm" viewBox="0 0 100 50"><rect width="100" height="50"/></svg>',
    ),
  });
  await expect(page.getByText("Vector parsed: 300 mm cut path")).toBeVisible();
  await expect(page.getByText("Stock: 50 cm²")).toBeVisible();
});

test("creates an order and moves it through paid and proofing", async ({
  page,
}) => {
  await page.goto("/checkout");
  await page.getByLabel("Test email").fill("submission@example.invalid");
  await page.getByRole("button", { name: "Place demo order" }).click();
  await expect(page.getByRole("status")).toContainText("placed");
  await page.getByRole("link", { name: "Staff" }).click();
  const password = process.env.MIGRATION_E2E_PASSWORD;
  if (!password) throw new Error("Playwright staff password is missing");
  await page.getByLabel("Staff password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByRole("button", { name: "Simulate payment" }).click();
  await page.getByRole("button", { name: "Move to PROOFING" }).click();
  await expect(
    page.getByRole("button", { name: "Move to PRINTING" }),
  ).toBeVisible();
});
