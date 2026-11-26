// /api/vendor/store — el vendedor ve su puesto + menú completo y abre/cierra el puesto.
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser, unauthorized, forbidden, badRequest } from "@/lib/session";
import { storePatchSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  if (user.role !== "VENDEDOR" || !user.storeId) return forbidden("Solo vendedores con puesto asignado.");
  const store = await db.store.findUnique({
    where: { id: user.storeId },
    include: { products: { orderBy: { createdAt: "asc" } } },
  });
  return NextResponse.json({ store });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  if (user.role !== "VENDEDOR" || !user.storeId) return forbidden("Solo vendedores con puesto asignado.");
  const body = await req.json().catch(() => null);
  const parsed = storePatchSchema.safeParse(body);
  if (!parsed.success) return badRequest("Datos inválidos.");
  const store = await db.store.update({ where: { id: user.storeId }, data: { isOpen: parsed.data.isOpen } });
  return NextResponse.json({ store });
}
