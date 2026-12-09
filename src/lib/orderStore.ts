import { query } from "./db";
import type { OrderRecord } from "./mockData";

interface ShopOrderRow {
  id: string;
  order_number: string;
  user_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: OrderRecord["shippingAddress"] | string;
  items: OrderRecord["items"] | string;
  subtotal: string | number;
  tax_amount: string | number;
  shipping_fee: string | number;
  total_amount: string | number;
  currency: string;
  status: string;
  proof_status: string;
  proof_notes: string | null;
  proof_url: string | null;
  courier_name: string | null;
  tracking_number: string | null;
  tracking_url: string | null;
  payment_method: string | null;
  payment_id: string | null;
  payment_status: string | null;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  razorpay_signature: string | null;
  payment_error: string | null;
  paid_at: Date | string | null;
  created_at: Date | string;
}

const ORDER_COLUMNS = `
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
`;

function toMoneyNumber(value: string | number): number {
  const num = typeof value === "number" ? value : Number(value);
  return Math.round(num * 100) / 100;
}

function toDbMoney(value: number): string {
  return (Math.round(value * 100) / 100).toFixed(2);
}

function toIsoStringRequired(value: Date | string): string {
  if (value instanceof Date) {
    return value.toISOString();
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toISOString();
}

function toIsoStringOptional(value: Date | string | null | undefined): string | undefined {
  if (value === null || value === undefined) {
    return undefined;
  }
  return toIsoStringRequired(value);
}

function parseJsonColumn<T>(value: T | string): T {
  if (typeof value === "string") {
    return JSON.parse(value) as T;
  }
  return value;
}

function mapRowToOrderRecord(row: ShopOrderRow): OrderRecord {
  return {
    id: row.id,
    orderNumber: row.order_number,
    userId: row.user_id ?? undefined,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone,
    shippingAddress: parseJsonColumn<OrderRecord["shippingAddress"]>(row.shipping_address),
    items: parseJsonColumn<OrderRecord["items"]>(row.items),
    subtotal: toMoneyNumber(row.subtotal),
    taxAmount: toMoneyNumber(row.tax_amount),
    shippingFee: toMoneyNumber(row.shipping_fee),
    totalAmount: toMoneyNumber(row.total_amount),
    currency: row.currency,
    status: row.status as OrderRecord["status"],
    proofStatus: row.proof_status as OrderRecord["proofStatus"],
    proofNotes: row.proof_notes ?? undefined,
    proofUrl: row.proof_url ?? undefined,
    courierName: row.courier_name ?? undefined,
    trackingNumber: row.tracking_number ?? undefined,
    trackingUrl: row.tracking_url ?? undefined,
    paymentMethod: row.payment_method ?? undefined,
    paymentId: row.payment_id ?? undefined,
    paymentStatus: (row.payment_status ?? undefined) as OrderRecord["paymentStatus"],
    razorpayOrderId: row.razorpay_order_id ?? undefined,
    razorpayPaymentId: row.razorpay_payment_id ?? undefined,
    razorpaySignature: row.razorpay_signature ?? undefined,
    paymentError: row.payment_error ?? undefined,
    paidAt: toIsoStringOptional(row.paid_at),
    createdAt: toIsoStringRequired(row.created_at),
  };
}

export async function getAllOrders(): Promise<OrderRecord[]> {
  const result = await query<ShopOrderRow>(
    `SELECT ${ORDER_COLUMNS} FROM shop_orders ORDER BY created_at DESC`
  );
  return result.rows.map(mapRowToOrderRecord);
}

export async function getOrderByNumber(
  orderNumber: string
): Promise<OrderRecord | undefined> {
  const result = await query<ShopOrderRow>(
    `SELECT ${ORDER_COLUMNS} FROM shop_orders WHERE order_number = $1 LIMIT 1`,
    [orderNumber]
  );
  const row = result.rows[0];
  return row ? mapRowToOrderRecord(row) : undefined;
}

export async function getOrderByRazorpayOrderId(
  razorpayOrderId: string
): Promise<OrderRecord | undefined> {
  const result = await query<ShopOrderRow>(
    `SELECT ${ORDER_COLUMNS} FROM shop_orders WHERE razorpay_order_id = $1 ORDER BY created_at DESC LIMIT 1`,
    [razorpayOrderId]
  );
  const row = result.rows[0];
  return row ? mapRowToOrderRecord(row) : undefined;
}

export async function saveOrder(order: OrderRecord): Promise<OrderRecord> {
  const result = await query<ShopOrderRow>(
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
      AND shop_orders.status = 'PLACED'
    RETURNING ${ORDER_COLUMNS}`,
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
      toDbMoney(order.shippingFee),
      toDbMoney(order.totalAmount),
      order.currency,
      order.status,
      order.proofStatus,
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
      order.createdAt,
    ]
  );

  if (result.rows[0]) {
    return mapRowToOrderRecord(result.rows[0]);
  }

  const existing = await getOrderByNumber(order.orderNumber);
  if (!existing) {
    throw new Error(`Failed to persist order ${order.orderNumber}.`);
  }
  return existing;
}

export async function updateOrderStatus(
  orderNumber: string,
  updates: Partial<OrderRecord>
): Promise<OrderRecord | null> {
  const assignments: string[] = [];
  const params: unknown[] = [orderNumber];

  const pushColumn = (column: string, value: unknown, cast = "") => {
    params.push(value);
    assignments.push(`${column} = $${params.length}${cast}`);
  };

  if ("userId" in updates) pushColumn("user_id", updates.userId ?? null);
  if ("customerName" in updates && updates.customerName !== undefined) {
    pushColumn("customer_name", updates.customerName);
  }
  if ("customerEmail" in updates && updates.customerEmail !== undefined) {
    pushColumn("customer_email", updates.customerEmail);
  }
  if ("customerPhone" in updates && updates.customerPhone !== undefined) {
    pushColumn("customer_phone", updates.customerPhone);
  }
  if ("shippingAddress" in updates && updates.shippingAddress !== undefined) {
    pushColumn("shipping_address", JSON.stringify(updates.shippingAddress), "::jsonb");
  }
  if ("items" in updates && updates.items !== undefined) {
    pushColumn("items", JSON.stringify(updates.items), "::jsonb");
  }
  if ("subtotal" in updates && updates.subtotal !== undefined) {
    pushColumn("subtotal", toDbMoney(updates.subtotal));
  }
  if ("taxAmount" in updates && updates.taxAmount !== undefined) {
    pushColumn("tax_amount", toDbMoney(updates.taxAmount));
  }
  if ("shippingFee" in updates && updates.shippingFee !== undefined) {
    pushColumn("shipping_fee", toDbMoney(updates.shippingFee));
  }
  if ("totalAmount" in updates && updates.totalAmount !== undefined) {
    pushColumn("total_amount", toDbMoney(updates.totalAmount));
  }
  if ("currency" in updates && updates.currency !== undefined) {
    pushColumn("currency", updates.currency);
  }
  if ("status" in updates && updates.status !== undefined) {
    pushColumn("status", updates.status);
  }
  if ("proofStatus" in updates && updates.proofStatus !== undefined) {
    pushColumn("proof_status", updates.proofStatus);
  }
  if ("proofNotes" in updates) pushColumn("proof_notes", updates.proofNotes ?? null);
  if ("proofUrl" in updates) pushColumn("proof_url", updates.proofUrl ?? null);
  if ("courierName" in updates) pushColumn("courier_name", updates.courierName ?? null);
  if ("trackingNumber" in updates) {
    pushColumn("tracking_number", updates.trackingNumber ?? null);
  }
  if ("trackingUrl" in updates) pushColumn("tracking_url", updates.trackingUrl ?? null);
  if ("paymentMethod" in updates) {
    pushColumn("payment_method", updates.paymentMethod ?? null);
  }
  if ("paymentId" in updates) pushColumn("payment_id", updates.paymentId ?? null);
  if ("paymentStatus" in updates) {
    pushColumn("payment_status", updates.paymentStatus ?? null);
  }
  if ("razorpayOrderId" in updates) {
    pushColumn("razorpay_order_id", updates.razorpayOrderId ?? null);
  }
  if ("razorpayPaymentId" in updates) {
    pushColumn("razorpay_payment_id", updates.razorpayPaymentId ?? null);
  }
  if ("razorpaySignature" in updates) {
    pushColumn("razorpay_signature", updates.razorpaySignature ?? null);
  }
  if ("paymentError" in updates) {
    pushColumn("payment_error", updates.paymentError ?? null);
  }
  if ("paidAt" in updates) {
    pushColumn("paid_at", updates.paidAt ?? null, "::timestamptz");
  }

  if (assignments.length === 0) {
    return (await getOrderByNumber(orderNumber)) ?? null;
  }

  // Prevent late failure/pending updates from overwriting an already captured/paid order.
  const isNonCapturedPaymentReset =
    (updates.paymentStatus === "FAILED" || updates.paymentStatus === "PENDING") &&
    (updates.status === undefined || updates.status === "PLACED");

  const guardClause = isNonCapturedPaymentReset
    ? " AND payment_status IS DISTINCT FROM 'CAPTURED' AND status = 'PLACED'"
    : "";

  const result = await query<ShopOrderRow>(
    `UPDATE shop_orders
     SET ${assignments.join(", ")}
     WHERE order_number = $1${guardClause}
     RETURNING ${ORDER_COLUMNS}`,
    params
  );

  if (result.rows[0]) {
    return mapRowToOrderRecord(result.rows[0]);
  }

  if (isNonCapturedPaymentReset) {
    return (await getOrderByNumber(orderNumber)) ?? null;
  }

  return null;
}

export async function finalizeCapturedOrder(input: {
  orderNumber: string;
  paymentMethod: string;
  paymentId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature?: string;
  paidAt: string;
}): Promise<{ finalized: boolean; order: OrderRecord | null }> {
  const result = await query<ShopOrderRow>(
    `UPDATE shop_orders
     SET
       status = 'PAID',
       proof_status = COALESCE(NULLIF(proof_status, ''), 'PENDING'),
       payment_status = 'CAPTURED',
       payment_method = $2,
       payment_id = $3,
       razorpay_order_id = $4,
       razorpay_payment_id = $5,
       razorpay_signature = COALESCE($6, razorpay_signature),
       payment_error = NULL,
       paid_at = COALESCE(paid_at, $7::timestamptz)
     WHERE order_number = $1
       AND payment_status IS DISTINCT FROM 'CAPTURED'
       AND status = 'PLACED'
       AND (razorpay_order_id IS NULL OR razorpay_order_id = $4)
     RETURNING ${ORDER_COLUMNS}`,
    [
      input.orderNumber,
      input.paymentMethod,
      input.paymentId,
      input.razorpayOrderId,
      input.razorpayPaymentId,
      input.razorpaySignature ?? null,
      input.paidAt,
    ]
  );

  if (result.rows[0]) {
    return {
      finalized: true,
      order: mapRowToOrderRecord(result.rows[0]),
    };
  }

  const existing = await getOrderByNumber(input.orderNumber);
  return {
    finalized: false,
    order: existing ?? null,
  };
}
