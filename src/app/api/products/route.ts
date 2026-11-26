// /api/products — list products, optionally filtered by storeId or category.
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const storeId = url.searchParams.get("storeId");
  const category = url.searchParams.get("category");

  const products = await db.product.findMany({
    where: {
      available: true,
      ...(storeId ? { storeId } : {}),
      ...(category ? { category } : {}),
    },
    orderBy: { popular: "desc" },
    select: {
      id: true,
      storeId: true,
      name: true,
      desc: true,
      emoji: true,
      color: true,
      price: true,
      category: true,
      popular: true,
    },
  });
  return NextResponse.json({ products });
}
