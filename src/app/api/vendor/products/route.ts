// /api/vendor/products — el vendedor crea productos en SU puesto (storeId sale de la sesión).
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser, unauthorized, forbidden, badRequest } from "@/lib/session";
import { productSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  if (user.role !== "VENDEDOR" || !user.storeId) return forbidden("Solo vendedores con puesto asignado.");
  const body = await req.json().catch(() => null);
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "Datos inválidos.");
  const product = await db.product.create({
    data: { ...parsed.data, storeId: user.storeId, color: "linear-gradient(135deg,#f0e4c8,#e4d3a8)" },
  });
  return NextResponse.json({ product }, { status: 201 });
}
