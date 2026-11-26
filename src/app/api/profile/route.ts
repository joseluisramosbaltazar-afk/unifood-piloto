// /api/profile — read & update the authenticated user's profile.
// Users can only edit their own profile. Role/storeId are NOT editable here.

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser, unauthorized, badRequest } from "@/lib/session";
import { profileSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const profile = await db.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      controlNumber: true,
      faculty: true,
      storeId: true,
      createdAt: true,
    },
  });
  if (!profile) {
    return NextResponse.json({ error: "No encontrado." }, { status: 404 });
  }

  // Stats for the profile card (own orders only).
  const orderCount = await db.order.count({ where: { userId: user.id } });
  const totalSpent = await db.order.aggregate({
    where: { userId: user.id, status: { not: 4 } },
    _sum: { total: true },
  });

  return NextResponse.json({
    profile,
    stats: { orderCount, totalSpent: totalSpent._sum.total ?? 0 },
  });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return badRequest("Cuerpo inválido.");
  }
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return badRequest(parsed.error.issues[0]?.message ?? "Datos inválidos.");
  }
  const { name, controlNumber, faculty } = parsed.data;

  const updated = await db.user.update({
    where: { id: user.id },
    data: {
      name,
      controlNumber: controlNumber || null,
      faculty: faculty || null,
    },
    select: { id: true, name: true, controlNumber: true, faculty: true },
  });

  return NextResponse.json({ profile: updated });
}
