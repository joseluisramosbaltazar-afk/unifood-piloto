// src/components/app/views/VendorView.tsx
"use client";

import { useEffect, useState, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ORDER_STATUS_LABELS, type Order } from "@/lib/types";
import { toast } from "sonner";
import { useSession } from "next-auth/react";
import { VendorMenu } from "@/components/app/views/VendorMenu";

export function VendorView() {
  const { data: session } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    fetch("/api/vendor/orders")
      .then((r) => r.json())
      .then((d) => setOrders(d.orders ?? []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function updateStatus(orderId: string, newStatus: number) {
    setBusy(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "No se pudo actualizar.");
        return;
      }
      toast.success("Estado actualizado.");
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? data.order : o))
      );
    } finally {
      setBusy(null);
    }
  }

  // Stats
  const pending = orders.filter((o) => o.status === 0).length;
  const inProgress = orders.filter((o) => o.status === 1 || o.status === 2).length;
  const ready = orders.filter((o) => o.status === 3).length;
  const todayRevenue = orders
    .filter((o) => o.status !== 4)
    .reduce((s, o) => s + o.total, 0);

  return (
    <div className="space-y-6">
      {/* Top banner */}
      <div className="rounded-2xl p-5 bg-[#16181d] text-white flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold">🛠️ Panel de vendedor</h2>
          <p className="text-xs text-white/60 mt-1">
            {session?.user?.role === "ADMIN" ? "Vista de administrador" : "Gestiona los pedidos de tu puesto"}
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={load}>
          ↻ Actualizar
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="p-4">
          <div className="text-2xl font-extrabold text-[#c99e4e]">{pending}</div>
          <div className="text-xs text-muted-foreground">Pendientes</div>
        </Card>
        <Card className="p-4">
          <div className="text-2xl font-extrabold text-[#1f5fd6]">{inProgress}</div>
          <div className="text-xs text-muted-foreground">En proceso</div>
        </Card>
        <Card className="p-4">
          <div className="text-2xl font-extrabold text-[#2e8b66]">{ready}</div>
          <div className="text-xs text-muted-foreground">Listos</div>
        </Card>
        <Card className="p-4">
          <div className="text-2xl font-extrabold text-[#17493a]">${todayRevenue}</div>
          <div className="text-xs text-muted-foreground">Ingresos</div>
        </Card>
      </div>

      {session?.user?.role === "VENDEDOR" && <VendorMenu />}

      {/* Orders */}
      {loading ? (
        <p className="text-muted-foreground">Cargando pedidos…</p>
      ) : orders.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-5xl mb-3">📭</div>
          <p className="text-muted-foreground">No hay pedidos para tu puesto.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => {
            const st = ORDER_STATUS_LABELS[o.status];
            return (
              <Card
                key={o.id}
                className="p-4 border-l-4"
                style={{
                  borderLeftColor:
                    o.status === 3 ? "#2e8b66" :
                    o.status === 2 ? "#c99e4e" :
                    o.status === 1 ? "#1f5fd6" :
                    o.status === 4 ? "#e5484d" :
                    "#e8eaee",
                }}
              >
                <div className="flex justify-between items-start flex-wrap gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold">
                        {o.user?.name ?? "Cliente"}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {st.label}
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {new Date(o.createdAt).toLocaleString("es-MX", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                      {o.user?.email ? ` · ${o.user.email}` : ""}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold">${o.total}</div>
                  </div>
                </div>

                <div className="mt-3 space-y-1">
                  {o.items.map((it) => (
                    <div key={it.id} className="text-sm flex justify-between">
                      <span>
                        {it.emoji} {it.quantity}× {it.name}
                      </span>
                      <span className="text-muted-foreground">
                        ${it.price * it.quantity}
                      </span>
                    </div>
                  ))}
                </div>

                {o.notes && (
                  <div className="mt-2 text-xs bg-muted/40 rounded p-2">
                    📝 {o.notes}
                  </div>
                )}

                {/* Action buttons */}
                <div className="mt-3 flex gap-2 flex-wrap">
                  {o.status === 0 && (
                    <>
                      <Button
                        size="sm"
                        className="bg-[#1f5fd6] hover:bg-[#194cae]"
                        disabled={busy === o.id}
                        onClick={() => updateStatus(o.id, 1)}
                      >
                        Aceptar
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-destructive"
                        disabled={busy === o.id}
                        onClick={() => updateStatus(o.id, 4)}
                      >
                        Cancelar
                      </Button>
                    </>
                  )}
                  {o.status === 1 && (
                    <Button
                      size="sm"
                      className="bg-[#c99e4e] hover:bg-[#b88e3e] text-[#17493a]"
                      disabled={busy === o.id}
                      onClick={() => updateStatus(o.id, 2)}
                    >
                      Empezar a preparar
                    </Button>
                  )}
                  {o.status === 2 && (
                    <Button
                      size="sm"
                      className="bg-[#2e8b66] hover:bg-[#237252]"
                      disabled={busy === o.id}
                      onClick={() => updateStatus(o.id, 3)}
                    >
                      Marcar como listo
                    </Button>
                  )}
                  {o.status === 3 && (
                    <div className="text-sm text-[#2e8b66] font-semibold flex items-center gap-1">
                      ✅ Listo para entrega
                    </div>
                  )}
                  {o.status === 4 && (
                    <div className="text-sm text-destructive font-semibold">
                      Cancelado
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
