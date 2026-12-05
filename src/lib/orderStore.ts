import fs from "fs";
import path from "path";
import { INITIAL_ORDERS, OrderRecord } from "./mockData";

const DATA_DIR = path.join(process.cwd(), ".data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

const globalForOrders = globalThis as typeof globalThis & {
  __printcraftOrdersCache?: OrderRecord[];
};

function getSeedOrders(): OrderRecord[] {
  return INITIAL_ORDERS.map((order) => ({ ...order }));
}

function writeOrdersFile(orders: OrderRecord[]): void {
  globalForOrders.__printcraftOrdersCache = orders;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tempFile = `${ORDERS_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(orders, null, 2), "utf8");
    try {
      fs.renameSync(tempFile, ORDERS_FILE);
    } catch {
      fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf8");
      if (fs.existsSync(tempFile)) {
        fs.unlinkSync(tempFile);
      }
    }
  } catch (err) {
    console.warn("Could not persist orders to local store; using in-memory fallback:", err);
  }
}

function readOrdersStore(): OrderRecord[] {
  try {
    if (fs.existsSync(ORDERS_FILE)) {
      const raw = fs.readFileSync(ORDERS_FILE, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        globalForOrders.__printcraftOrdersCache = parsed as OrderRecord[];
        return parsed as OrderRecord[];
      }
    }
  } catch (err) {
    console.warn("Could not read orders file; falling back to cache/seed:", err);
    if (globalForOrders.__printcraftOrdersCache) {
      return globalForOrders.__printcraftOrdersCache;
    }
  }

  const seeded = globalForOrders.__printcraftOrdersCache ?? getSeedOrders();
  writeOrdersFile(seeded);
  return seeded;
}

export function getAllOrders(): OrderRecord[] {
  return readOrdersStore();
}

export function getOrderByNumber(orderNumber: string): OrderRecord | undefined {
  return readOrdersStore().find((o) => o.orderNumber === orderNumber);
}

export function getOrderByRazorpayOrderId(razorpayOrderId: string): OrderRecord | undefined {
  return readOrdersStore().find((o) => o.razorpayOrderId === razorpayOrderId);
}

export function saveOrder(order: OrderRecord): OrderRecord {
  const orders = readOrdersStore();
  const existingIdx = orders.findIndex((o) => o.orderNumber === order.orderNumber);
  if (existingIdx >= 0) {
    orders[existingIdx] = order;
  } else {
    orders.unshift(order);
  }
  writeOrdersFile(orders);
  return order;
}

export function updateOrderStatus(
  orderNumber: string,
  updates: Partial<OrderRecord>
): OrderRecord | null {
  const orders = readOrdersStore();
  const existingIdx = orders.findIndex((o) => o.orderNumber === orderNumber);
  if (existingIdx < 0) return null;

  const updated: OrderRecord = {
    ...orders[existingIdx],
    ...updates,
  };
  orders[existingIdx] = updated;
  writeOrdersFile(orders);
  return updated;
}
