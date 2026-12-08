import { randomUUID } from "node:crypto";
import { PrismaClient, Prisma } from "@prisma/client";
import {
  calculateQuote,
  canAdvance,
  type OrderInput,
  type OrderStatus,
} from "@printcraft/shared";
import config from "./config";

type Quote = ReturnType<typeof calculateQuote>;
type Order = OrderInput &
  Quote & {
    id: string;
    requestKey: string;
    status: OrderStatus;
    createdAt: Date;
  };
const db = config.MIGRATION_DATABASE_URL ? new PrismaClient() : undefined;
const memory = new Map<string, Order>();

function sameOrder(order: Order, input: OrderInput) {
  return (
    order.email === input.email &&
    order.sku === input.sku &&
    order.quantity === input.quantity
  );
}
export async function createOrder(input: OrderInput, requestKey: string) {
  const existing = db
    ? await db.demoOrder.findUnique({ where: { requestKey } })
    : memory.get(requestKey);
  if (existing) return sameOrder(existing as Order, input) ? existing : null;
  const quote = calculateQuote(input.sku, input.quantity);
  const order = {
    ...input,
    ...quote,
    id: randomUUID(),
    requestKey,
    status: "PLACED" as const,
    createdAt: new Date(),
  };
  if (!db) {
    memory.set(requestKey, order);
    return order;
  }
  try {
    return await db.demoOrder.create({
      data: { ...order, history: { create: { status: "PLACED" } } },
    });
  } catch (error) {
    if (
      !(error instanceof Prisma.PrismaClientKnownRequestError) ||
      error.code !== "P2002"
    )
      throw error;
    const concurrent = await db.demoOrder.findUnique({ where: { requestKey } });
    return concurrent && sameOrder(concurrent as Order, input)
      ? concurrent
      : null;
  }
}

export async function listOrders(limit: number) {
  return db
    ? db.demoOrder.findMany({
        take: limit,
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      })
    : [...memory.values()].reverse().slice(0, limit);
}

export async function advanceOrder(id: string, target: OrderStatus) {
  if (!db) {
    const order = [...memory.values()].find((item) => item.id === id);
    if (!order || !canAdvance(order.status, target)) return null;
    order.status = target;
    return order;
  }
  return db.$transaction(async (tx) => {
    const current = await tx.demoOrder.findUnique({ where: { id } });
    if (!current || !canAdvance(current.status, target)) return null;
    const result = await tx.demoOrder.updateMany({
      where: { id, status: current.status },
      data: { status: target },
    });
    if (result.count !== 1) return null;
    await tx.statusHistory.create({ data: { orderId: id, status: target } });
    return { ...current, status: target };
  });
}

export async function ready() {
  if (db) await db.$queryRaw`SELECT 1`;
  return db ? "postgres" : "memory";
}
