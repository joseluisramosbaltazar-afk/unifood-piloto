// /api/orders — authenticated endpoints for orders.
// POST: create order from cart (only the authenticated user's own orders).
// GET: list the authenticated user's orders (vendor sees their store's orders instead).

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser, unauthorized, badRequest } from "@/lib/session";
import { createOrderSchema } from "@/lib/validation";

export const runtime = "nodejs";

// ===== GET: list orders =====
// - CLIENTE: only their own orders (userId == session.id).
// - VENDEDOR: orders for their assigned store.
// - ADMIN: all orders.
export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  let orders;
  if (user.role === "ADMIN") {
    orders = await db.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        store: { select: { name: true, emoji: true } },
        items: true,
        user: { select: { name: true, email: true } },
      },
    });
  } else if (user.role === "VENDEDOR" && user.storeId) {
    orders = await db.order.findMany({
      where: { storeId: user.storeId },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        items: true,
        user: { select: { name: true, email: true } },
      },
    });
  } else {
    // CLIENTE: only their own.
    orders = await db.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        store: { select: { name: true, emoji: true } },
        items: true,
      },
    });
  }

  return NextResponse.json({ orders });
}

// ===== POST: create order =====
// Validates cart, verifies all products belong to the claimed store,
// computes the total server-side (never trusts a client-sent total),
// and stores a snapshot of each product's name/emoji/price at order time.
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  // Only CLIENTE and ADMIN can place orders (vendors are operators).
  if (user.role === "VENDEDOR") {
    return NextResponse.json(
      { error: "Los vendedores no pueden crear pedidos." },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return badRequest("Cuerpo de la petición inválido.");
  }

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return badRequest(parsed.error.issues[0]?.message ?? "Datos inválidos.");
  }
  const { storeId, items, notes } = parsed.data;

  // Verify the store exists and is open.
  const store = await db.store.findUnique({ where: { id: storeId } });
  if (!store) return badRequest("El puesto no existe.");
  if (!store.isOpen) return badRequest("El puesto está cerrado.");

  // Fetch all referenced products in one query.
  const productIds = items.map((i) => i.productId);
  const products = await db.product.findMany({
    where: { id: { in: productIds } },
    select: {
      id: true,
      storeId: true,
      name: true,
      emoji: true,
      color: true,
      price: true,
      available: true,
    },
  });

  // Every cart item must exist AND belong to the claimed store.
  if (products.length !== items.length) {
    return badRequest("Uno o más productos no existen.");
  }
  for (const p of products) {
    if (!p.available) {
      return badRequest(`"${p.name}" ya no está disponible.`);
    }
    if (p.storeId !== storeId) {
      return badRequest("Todos los productos deben ser del mismo puesto.");
    }
  }

  // Compute the total server-side.
  let total = 0;
  const orderItemsData = items.map((it) => {
    const p = products.find((pp) => pp.id === it.productId)!;
    total += p.price * it.quantity;
    return {
      productId: p.id,
      name: p.name, // snapshot
      emoji: p.emoji,
      price: p.price, // snapshot
      quantity: it.quantity,
    };
  });

  const order = await db.order.create({
    data: {
      userId: user.id,
      storeId,
      total,
      notes: notes || null,
      items: { create: orderItemsData },
    },
    include: { items: true, store: { select: { name: true, emoji: true } } },
  });

  return NextResponse.json({ order }, { status: 201 });
}
