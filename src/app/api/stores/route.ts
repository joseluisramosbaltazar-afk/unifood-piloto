// /api/stores — list stores (public read, no auth needed to browse catalog).
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const stores = await db.store.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      description: true,
      emoji: true,
      color: true,
      horario: true,
      prepTime: true,
      isOpen: true,
    },
  });
  return NextResponse.json({ stores });
}
