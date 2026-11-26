// src/components/app/views/BackupView.tsx
"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface BackupEntry {
  id: string;
  filename: string;
  sizeBytes: number;
  createdAt: string;
  user?: { name: string | null; email: string | null };
}

export function BackupView() {
  const [backups, setBackups] = useState<BackupEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const load = () => {
    setLoading(true);
    fetch("/api/backup")
      .then((r) => r.json())
      .then((d) => setBackups(d.backups ?? []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  async function createBackup() {
    setCreating(true);
    try {
      const res = await fetch("/api/backup", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "No se pudo crear la copia.");
        return;
      }
      toast.success(`Copia creada: ${data.filename}`);
      load();
    } finally {
      setCreating(false);
    }
  }

  function download(filename: string) {
    window.open(`/api/backup?download=${encodeURIComponent(filename)}`, "_blank");
  }

  function formatSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold">💾 Copias de seguridad</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Exporta una foto JSON de toda la base de datos. Incluye hashes de
            contraseñas para que la copia sea restorable.
          </p>
        </div>
        <Button onClick={createBackup} disabled={creating}>
          {creating ? "Generando…" : "＋ Nueva copia"}
        </Button>
      </div>

      <Card className="p-4 bg-[#f3ead1]/60 border-[#c99e4e]/40">
        <div className="flex gap-3 items-start">
          <div className="text-2xl">ℹ️</div>
          <div className="text-sm text-[#8a6a2f]">
            <p className="font-semibold">¿Qué incluye la copia?</p>
            <p className="mt-1">
              Usuarios (con hashes de contraseña), tiendas, productos, pedidos,
              líneas de pedido y el log de backups. Los archivos se guardan en
              el servidor en <code className="bg-white px-1 rounded">BACKUP_DIR</code>,
              nunca se exponen públicamente. Solo el rol <strong>ADMIN</strong>{" "}
              puede generar o descargar copias.
            </p>
          </div>
        </div>
      </Card>

      {loading ? (
        <p className="text-muted-foreground">Cargando…</p>
      ) : backups.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-5xl mb-3">📦</div>
          <p className="text-muted-foreground">
            No hay copias todavía. Crea la primera con el botón de arriba.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {backups.map((b) => (
            <Card key={b.id} className="p-4 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3 min-w-0">
                <div className="text-3xl">📄</div>
                <div className="min-w-0">
                  <div className="font-mono text-sm truncate">{b.filename}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {new Date(b.createdAt).toLocaleString("es-MX", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}{" "}
                    · {formatSize(b.sizeBytes)}
                    {b.user && ` · por ${b.user.name ?? b.user.email}`}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">JSON</Badge>
                <Button size="sm" variant="outline" onClick={() => download(b.filename)}>
                  ↓ Descargar
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
