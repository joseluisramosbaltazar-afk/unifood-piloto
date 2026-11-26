// lib/session.ts
// Helpers to enforce authentication and role-based access in API routes.

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export type SessionUser = {
  id: string;
  email: string;
  name?: string | null;
  role: "CLIENTE" | "VENDEDOR" | "ADMIN";
  storeId?: string;
};

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;
  const u = session.user as {
    id?: string;
    email?: string;
    name?: string | null;
    role?: string;
    storeId?: string;
  };
  if (!u.id || !u.email) return null;
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    role: (u.role as SessionUser["role"]) ?? "CLIENTE",
    storeId: u.storeId && u.storeId.length > 0 ? u.storeId : undefined,
  };
}

/**
 * Standard 401 JSON response shape used across all protected endpoints.
 */
export function unauthorized() {
  return Response.json(
    { error: "No autenticado." },
    { status: 401 }
  );
}

export function forbidden(msg = "Acción no permitida.") {
  return Response.json({ error: msg }, { status: 403 });
}

export function badRequest(error: string) {
  return Response.json({ error }, { status: 400 });
}

/**
 * Returns the store managed by the given vendor user, or null if the user
 * is not a VENDEDOR or has no store assigned.
 */
export async function getVendorStore(user: SessionUser) {
  if (user.role !== "VENDEDOR" || !user.storeId) return null;
  return db.store.findUnique({ where: { id: user.storeId } });
}
