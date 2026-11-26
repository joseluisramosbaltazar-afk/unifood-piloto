// /api/orders/[id] — fetch a single order.
// Enforces ownership: a CLIENTE can only see their own orders.

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser, unauthorized, forbidden } from "@/lib/session";
import { cuidParamSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const { id } = await ctx.params;
  const parsed = cuidParamSchema.safeParse(id);
  if (!parsed.success) {
    return NextResponse.json({ error: "ID inválido." }, { status: 400 });
  }

  const order = await db.order.findUnique({
    where: { id: parsed.data },
    include: {
      items: true,
      store: { select: { name: true, emoji: true, prepTime: true } },
    },
  });
  if (!order) {
    return NextResponse.json({ error: "Pedido no encontrado." }, { status: 404 });
  }

  // Authorization: owner, vendor of this store, or admin.
  if (user.role === "CLIENTE" && order.userId !== user.id) {
    return forbidden("No tienes acceso a este pedido.");
  }
  if (
    user.role === "VENDEDOR" &&
    (!user.storeId || user.storeId !== order.storeId)
  ) {
    return forbidden("Este pedido no pertenece a tu puesto.");
  }

  return NextResponse.json({ order });
}
