import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { Pool, type PoolConfig } from "pg";
import type { OrderRecord } from "../src/lib/mockData";

// Load .env.local first (Next.js convention), then .env without overriding existing shell vars.
dotenv.config({ path: path.join(process.cwd(), ".env.local"), quiet: true });
dotenv.config({ path: path.join(process.cwd(), ".env"), quiet: true });

function buildPoolConfig(databaseUrl: string): PoolConfig {
  let parsed: URL;
  try {
    parsed = new URL(databaseUrl);
  } catch {
    throw new Error("Invalid DATABASE_URL / DIRECT_URL format.");
  }

  const isLocal =
    parsed.hostname === "localhost" ||
    parsed.hostname === "127.0.0.1" ||
    parsed.hostname === "::1";
  const sslMode = parsed.searchParams.get("sslmode");

  let ssl: PoolConfig["ssl"];
  if (!isLocal && sslMode !== "disable") {
    if (
      (sslMode === "require" || sslMode === "prefer") &&
      !parsed.searchParams.has("sslrootcert") &&
      !parsed.searchParams.has("uselibpqcompat")
    ) {
      parsed.searchParams.set("uselibpqcompat", "true");
    } else if (!sslMode && !parsed.searchParams.has("ssl")) {
      ssl = { rejectUnauthorized: false };
    }
  }

  return {
    connectionString: parsed.toString(),
    ...(ssl !== undefined ? { ssl } : {}),
    max: 3,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 10000,
  };
}

function toDbMoney(value: number): string {
  const num = Number.isFinite(value) ? value : 0;
  return (Math.round(num * 100) / 100).toFixed(2);
}

async function main() {
  const ordersFile = path.join(process.cwd(), ".data", "orders.json");

  if (!fs.existsSync(ordersFile)) {
    console.log("No .data/orders.json found. Nothing to migrate.");
    return;
  }

  const raw = fs.readFileSync(ordersFile, "utf8").trim();
  if (!raw) {
    console.log(".data/orders.json is empty. Nothing to migrate.");
    return;
  }

  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error("Expected .data/orders.json to contain a JSON array.");
  }

  const orders = parsed as OrderRecord[];
  if (orders.length === 0) {
    console.log(".data/orders.json contains 0 orders. Nothing to migrate.");
    return;
  }

  const dbUrl =
    process.env.DIRECT_URL?.trim() || process.env.DATABASE_URL?.trim();
  if (!dbUrl) {
    throw new Error(
      "Missing DATABASE_URL or DIRECT_URL in environment / .env.local."
    );
  }

  const pool = new Pool(buildPoolConfig(dbUrl));
  let upserted = 0;
  let skippedCaptured = 0;

  try {
    for (const order of orders) {
      const result = await pool.query<{ order_number: string }>(
        `INSERT INTO shop_orders (
          id,
          order_number,
          user_id,
          customer_name,
          customer_email,
          customer_phone,
          shipping_address,
          items,
          subtotal,
          tax_amount,
          shipping_fee,
          total_amount,
          currency,
          status,
          proof_status,
          proof_notes,
          proof_url,
          courier_name,
          tracking_number,
          tracking_url,
          payment_method,
          payment_id,
          payment_status,
          razorpay_order_id,
          razorpay_payment_id,
          razorpay_signature,
          payment_error,
          paid_at,
          created_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6,
          $7::jsonb, $8::jsonb, $9, $10, $11, $12,
          $13, $14, $15, $16, $17,
          $18, $19, $20,
          $21, $22, $23,
          $24, $25, $26,
          $27, $28::timestamptz, $29::timestamptz
        )
        ON CONFLICT (order_number) DO UPDATE SET
          user_id = EXCLUDED.user_id,
          customer_name = EXCLUDED.customer_name,
          customer_email = EXCLUDED.customer_email,
          customer_phone = EXCLUDED.customer_phone,
          shipping_address = EXCLUDED.shipping_address,
          items = EXCLUDED.items,
          subtotal = EXCLUDED.subtotal,
          tax_amount = EXCLUDED.tax_amount,
          shipping_fee = EXCLUDED.shipping_fee,
          total_amount = EXCLUDED.total_amount,
          currency = EXCLUDED.currency,
          status = EXCLUDED.status,
          proof_status = EXCLUDED.proof_status,
          proof_notes = EXCLUDED.proof_notes,
          proof_url = EXCLUDED.proof_url,
          courier_name = EXCLUDED.courier_name,
          tracking_number = EXCLUDED.tracking_number,
          tracking_url = EXCLUDED.tracking_url,
          payment_method = EXCLUDED.payment_method,
          payment_id = EXCLUDED.payment_id,
          payment_status = EXCLUDED.payment_status,
          razorpay_order_id = EXCLUDED.razorpay_order_id,
          razorpay_payment_id = EXCLUDED.razorpay_payment_id,
          razorpay_signature = EXCLUDED.razorpay_signature,
          payment_error = EXCLUDED.payment_error,
          paid_at = EXCLUDED.paid_at
        WHERE shop_orders.payment_status IS DISTINCT FROM 'CAPTURED'
        RETURNING order_number`,
        [
          order.id,
          order.orderNumber,
          order.userId ?? null,
          order.customerName,
          order.customerEmail,
          order.customerPhone,
          JSON.stringify(order.shippingAddress),
          JSON.stringify(order.items),
          toDbMoney(order.subtotal),
          toDbMoney(order.taxAmount),
          toDbMoney(order.shippingFee ?? 0),
          toDbMoney(order.totalAmount),
          order.currency || "INR",
          order.status || "PLACED",
          order.proofStatus || "PENDING",
          order.proofNotes ?? null,
          order.proofUrl ?? null,
          order.courierName ?? null,
          order.trackingNumber ?? null,
          order.trackingUrl ?? null,
          order.paymentMethod ?? null,
          order.paymentId ?? null,
          order.paymentStatus ?? null,
          order.razorpayOrderId ?? null,
          order.razorpayPaymentId ?? null,
          order.razorpaySignature ?? null,
          order.paymentError ?? null,
          order.paidAt ?? null,
          order.createdAt || new Date().toISOString(),
        ]
      );

      if (result.rows.length > 0) {
        upserted += 1;
      } else {
        skippedCaptured += 1;
      }
    }

    console.log(
      `Migration complete: ${upserted} order(s) upserted, ${skippedCaptured} existing CAPTURED order(s) preserved (total in JSON: ${orders.length}).`
    );
  } finally {
    await pool.end();
  }
}

main().catch((err: unknown) => {
  console.error(
    "Order migration failed:",
    err instanceof Error ? err.message : "Unknown error"
  );
  process.exit(1);
});
