// /api/vendor/products/[id] — editar precio, nombre o disponibilidad de un producto propio.
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser, unauthorized, forbidden, badRequest } from "@/lib/session";
import { cuidParamSchema, productPatchSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  if (user.role !== "VENDEDOR" || !user.storeId) return forbidden("Solo vendedores con puesto asignado.");
  const { id } = await ctx.params;
  const idOk = cuidParamSchema.safeParse(id);
  if (!idOk.success) return badRequest("ID inválido.");
  const body = await req.json().catch(() => null);
  const parsed = productPatchSchema.safeParse(body);
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "Datos inválidos.");

  const existing = await db.product.findUnique({ where: { id: idOk.data }, select: { storeId: true } });
  if (!existing || existing.storeId !== user.storeId) return forbidden("Este producto no es de tu puesto.");

  const product = await db.product.update({ where: { id: idOk.data }, data: parsed.data });
  return NextResponse.json({ product });
}
