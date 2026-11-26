// /api/backup — admin-only backup endpoints.
// POST: create a new JSON snapshot of the database.
// GET: list recent backups.
// ?download=<filename> on GET: download a specific snapshot file.

import { NextResponse } from "next/server";
import { getSessionUser, unauthorized, forbidden } from "@/lib/session";
import { createBackup, listBackups, readBackup } from "@/lib/backup";
import { cuidParamSchema } from "@/lib/validation";

export const runtime = "nodejs";

function isAdmin(user: Awaited<ReturnType<typeof getSessionUser>>) {
  return user?.role === "ADMIN";
}

// ===== GET: list or download =====
export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  if (!isAdmin(user)) {
    return forbidden("Solo el administrador puede gestionar copias.");
  }

  const url = new URL(req.url);
  const download = url.searchParams.get("download");

  if (download) {
    // Stream the file back as an attachment.
    try {
      const { content, size } = await readBackup(download);
      return new Response(content, {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Content-Length": String(size),
          "Content-Disposition": `attachment; filename="${download}"`,
        },
      });
    } catch {
      return NextResponse.json(
        { error: "Archivo no encontrado." },
        { status: 404 }
      );
    }
  }

  const backups = await listBackups();
  return NextResponse.json({ backups });
}

// ===== POST: create a new backup =====
export async function POST() {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  if (!isAdmin(user)) {
    return forbidden("Solo el administrador puede generar copias.");
  }

  const result = await createBackup(user.id);
  // Don't leak the absolute server path.
  return NextResponse.json(
    {
      filename: result.filename,
      sizeBytes: result.sizeBytes,
      createdAt: result.createdAt,
    },
    { status: 201 }
  );
}
