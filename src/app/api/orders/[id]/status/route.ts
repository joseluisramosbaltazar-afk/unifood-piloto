// /api/orders/[id]/status — vendor/admin updates an order's status.
// Validates the transition server-side (no skipping states).

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  getSessionUser,
  unauthorized,
  forbidden,
  badRequest,
} from "@/lib/session";
import { cuidParamSchema, orderStatusSchema } from "@/lib/validation";

export const runtime = "nodejs";

// Valid forward transitions: 0(pendiente) -> 1(aceptado) -> 2(preparación) -> 3(listo)
// Cancellation: 0|1|2 -> 4(cancelado)
const VALID_TRANSITIONS: Record<number, number[]> = {
  0: [1, 4],
  1: [2, 4],
  2: [3, 4],
  3: [],
  4: [],
};

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const { id } = await ctx.params;
  const idParsed = cuidParamSchema.safeParse(id);
  if (!idParsed.success) return badRequest("ID inválido.");

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return badRequest("Cuerpo inválido.");
  }
  const parsed = orderStatusSchema.safeParse(
    (body as { status?: unknown })?.status
  );
  if (!parsed.success) {
    return badRequest("Estado inválido. Valores válidos: 1, 2, 3, 4.");
  }
  const newStatus = parsed.data;

  const order = await db.order.findUnique({
    where: { id: idParsed.data },
    select: { id: true, storeId: true, status: true, userId: true },
  });
  if (!order) {
    return NextResponse.json({ error: "Pedido no encontrado." }, { status: 404 });
  }

  // Un cliente solo puede cancelar su propio pedido mientras esté pendiente.
  if (user.role === "CLIENTE") {
    if (order.userId !== user.id) {
      return forbidden("No tienes acceso a este pedido.");
    }
    if (newStatus !== 4 || order.status !== 0) {
      return forbidden("Solo puedes cancelar pedidos que aún están pendientes.");
    }
  }

  // Vendor must own this store.
  if (user.role === "VENDEDOR" && order.storeId !== user.storeId) {
    return forbidden("Este pedido no pertenece a tu puesto.");
  }

  const allowed = VALID_TRANSITIONS[order.status] ?? [];
  if (!allowed.includes(newStatus)) {
    return NextResponse.json(
      {
        error: `Transición inválida: estado ${order.status} → ${newStatus}.`,
      },
      { status: 409 }
    );
  }

  const updated = await db.order.update({
    where: { id: order.id },
    data: { status: newStatus },
    include: { items: true, store: { select: { name: true, emoji: true } } },
  });

  return NextResponse.json({ order: updated });
}
