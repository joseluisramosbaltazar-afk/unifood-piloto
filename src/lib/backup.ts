// lib/backup.ts
// Database backup utilities. Exports all tables to a JSON snapshot file
// stored on the server filesystem. The sensitive User table is included
// (password hashes and all) because a backup is for disaster recovery;
// the endpoint that triggers this is admin-only (see /api/backup).

import { promises as fs } from "fs";
import path from "path";
import { db } from "@/lib/db";

export interface BackupResult {
  filename: string;
  absolutePath: string;
  sizeBytes: number;
  createdAt: string;
}

/**
 * Take a JSON snapshot of every table and write it to BACKUP_DIR.
 * Returns metadata about the produced file.
 */
export async function createBackup(triggeredBy: string): Promise<BackupResult> {
  const backupDir = process.env.BACKUP_DIR ?? "/tmp/unifood-backups";
  await fs.mkdir(backupDir, { recursive: true });

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const filename = `unifood-backup-${stamp}.json`;
  const absolutePath = path.join(backupDir, filename);

  // Pull every table. We exclude nothing — a backup must be restorable.
  const [users, stores, products, orders, orderItems, backupLogs] =
    await Promise.all([
      db.user.findMany(),
      db.store.findMany(),
      db.product.findMany(),
      db.order.findMany(),
      db.orderItem.findMany(),
      db.backupLog.findMany(),
    ]);

  const snapshot = {
    meta: {
      app: "UNIFOOD",
      version: 1,
      createdAt: new Date().toISOString(),
      triggeredBy,
      tables: [
        "User",
        "Store",
        "Product",
        "Order",
        "OrderItem",
        "BackupLog",
      ],
    },
    data: {
      users,
      stores,
      products,
      orders,
      orderItems,
      backupLogs,
    },
  };

  const text = JSON.stringify(snapshot, null, 2);
  await fs.writeFile(absolutePath, text, "utf8");
  const stat = await fs.stat(absolutePath);

  // Log the backup itself.
  await db.backupLog.create({
    data: {
      filename,
      sizeBytes: stat.size,
      triggeredBy,
    },
  });

  return {
    filename,
    absolutePath,
    sizeBytes: stat.size,
    createdAt: snapshot.meta.createdAt,
  };
}

/**
 * Read a backup file's content (used to stream it as a download).
 */
export async function readBackup(
  filename: string
): Promise<{ content: Buffer; size: number }> {
  const backupDir = process.env.BACKUP_DIR ?? "/tmp/unifood-backups";
  // Prevent path traversal: only the basename is allowed.
  const safe = path.basename(filename);
  if (safe !== filename) {
    throw new Error("Invalid backup filename");
  }
  const absolutePath = path.join(backupDir, safe);
  const content = await fs.readFile(absolutePath);
  const stat = await fs.stat(absolutePath);
  return { content, size: stat.size };
}

/**
 * List recent backups (newest first).
 */
export async function listBackups() {
  return db.backupLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 20,
    include: { user: { select: { email: true, name: true } } },
  });
}
