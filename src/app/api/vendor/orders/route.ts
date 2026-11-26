// /api/vendor/orders — vendor-only view of orders for their store.
// Vendor role is enforced; storeId is taken from the session, never from
// the request, so a vendor cannot read another store's orders.

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser, unauthorized, forbidden } from "@/lib/session";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  if (user.role !== "VENDEDOR" && user.role !== "ADMIN") {
    return forbidden("Solo vendedores y admin.");
  }

  // For ADMIN, allow ?storeId=... to inspect any store.
  const url = new URL(req.url);
  let storeId = user.storeId;
  if (user.role === "ADMIN") {
    const q = url.searchParams.get("storeId");
    if (q) storeId = q;
  }
  if (!storeId) {
    return NextResponse.json(
      { error: "No tienes puesto asignado." },
      { status: 400 }
    );
  }

  const orders = await db.order.findMany({
    where: { storeId },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      items: true,
      user: { select: { name: true, email: true } },
    },
  });

  return NextResponse.json({ storeId, orders });
}
