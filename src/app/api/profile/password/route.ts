// /api/profile/password — change the authenticated user's password.
// Re-validates the new password against the server-side policy, verifies
// the current password, and rejects reuse.

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  getSessionUser,
  unauthorized,
  badRequest,
} from "@/lib/session";
import {
  hashPassword,
  verifyPassword,
  validatePasswordPolicy,
} from "@/lib/password";
import { changePasswordSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return badRequest("Cuerpo inválido.");
  }
  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return badRequest(parsed.error.issues[0]?.message ?? "Datos inválidos.");
  }
  const { currentPassword, newPassword } = parsed.data;

  // Server-side policy enforcement on the new password.
  const policy = validatePasswordPolicy(newPassword);
  if (!policy.ok) {
    return NextResponse.json(
      { error: policy.errors.join(" ") },
      { status: 400 }
    );
  }

  const record = await db.user.findUnique({
    where: { id: user.id },
    select: { passwordHash: true },
  });
  if (!record) return unauthorized();

  if (!verifyPassword(currentPassword, record.passwordHash)) {
    return NextResponse.json(
      { error: "La contraseña actual es incorrecta." },
      { status: 400 }
    );
  }

  const newHash = hashPassword(newPassword);
  await db.user.update({
    where: { id: user.id },
    data: { passwordHash: newHash },
  });

  return NextResponse.json({ ok: true });
}
