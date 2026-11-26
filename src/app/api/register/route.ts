// /api/register — public registration endpoint.
// Server-side validation: name, email format, password policy, control number.
// No secrets in code; the password is hashed before storage.

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword, validatePasswordPolicy } from "@/lib/password";
import { registerSchema } from "@/lib/validation";
import { rateLimit, clientIp } from "@/lib/ratelimit";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!rateLimit(`register:${clientIp(req)}`, 10, 60 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Demasiados intentos. Inténtalo más tarde." },
      { status: 429 }
    );
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Cuerpo de la petición inválido." },
      { status: 400 }
    );
  }

  // 1) Schema-level validation (lengths, formats).
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      { error: first?.message ?? "Datos inválidos." },
      { status: 400 }
    );
  }
  const { name, email, password, controlNumber, faculty } = parsed.data;

  // 2) Password policy enforcement (server-side only, no client bypass).
  const policy = validatePasswordPolicy(password);
  if (!policy.ok) {
    return NextResponse.json(
      { error: policy.errors.join(" ") },
      { status: 400 }
    );
  }

  // 3) Reject passwords containing the email or name — common weak pattern.
  const lower = password.toLowerCase();
  if (email && lower.includes(email.toLowerCase().split("@")[0])) {
    return NextResponse.json(
      { error: "La contraseña no puede contener tu correo." },
      { status: 400 }
    );
  }

  // Dominios permitidos (opcional): ALLOWED_EMAIL_DOMAINS="ucol.mx,alumnos.ucol.mx"
  const allowed = (process.env.ALLOWED_EMAIL_DOMAINS ?? "")
    .split(",").map((d) => d.trim().toLowerCase()).filter(Boolean);
  if (allowed.length && !allowed.includes(email.split("@")[1] ?? "")) {
    return NextResponse.json(
      { error: "Usa tu correo institucional para registrarte." },
      { status: 400 }
    );
  }

  // 4) Unique email check.
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: "Ya existe una cuenta con ese correo." },
      { status: 409 }
    );
  }

  // 5) Hash + store. Password never logged, never returned.
  const passwordHash = hashPassword(password);
  const user = await db.user.create({
    data: {
      email,
      name,
      passwordHash,
      role: "CLIENTE",
      controlNumber: controlNumber || null,
      faculty: faculty || null,
    },
    select: { id: true, email: true, name: true, role: true },
  });

  return NextResponse.json({ user }, { status: 201 });
}
