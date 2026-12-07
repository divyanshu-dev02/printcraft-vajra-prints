import { INITIAL_ORDERS, OrderRecord } from "./mockData";

const shared = globalThis as typeof globalThis & {
  printcraftDemoOrders?: OrderRecord[];
  printcraftDemoPaymentOrders?: Map<string, string>;
};
const globalOrders = shared.printcraftDemoOrders ??= structuredClone(INITIAL_ORDERS);
export const paymentOrders = shared.printcraftDemoPaymentOrders ??= new Map<string, string>();

export function getAllOrders(): OrderRecord[] {
  return globalOrders;
}

export function getOrderByNumber(orderNumber: string): OrderRecord | undefined {
  return globalOrders.find((o) => o.orderNumber === orderNumber);
}

export function saveOrder(order: OrderRecord): OrderRecord {
  const existingIdx = globalOrders.findIndex((o) => o.orderNumber === order.orderNumber);
  if (existingIdx >= 0) {
    globalOrders[existingIdx] = order;
  } else {
    globalOrders.unshift(order);
  }
  return order;
}

export function updateOrderStatus(
  orderNumber: string,
  updates: Partial<OrderRecord>
): OrderRecord | null {
  const order = getOrderByNumber(orderNumber);
  if (!order) return null;
  Object.assign(order, updates);
  return order;
}

