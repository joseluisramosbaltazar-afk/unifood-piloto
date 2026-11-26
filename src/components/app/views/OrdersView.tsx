// src/components/app/views/OrdersView.tsx
"use client";

import { useEffect, useState, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ORDER_STATUS_LABELS, type Order } from "@/lib/types";
import { toast } from "sonner";
import { useSession } from "next-auth/react";

const TIMELINE = [
  { status: 0, label: "Pedido recibido", icon: "📝" },
  { status: 1, label: "Aceptado por el puesto", icon: "✅" },
  { status: 2, label: "En preparación", icon: "👨‍🍳" },
  { status: 3, label: "Listo para recoger", icon: "📦" },
];

export function OrdersView() {
  const { data: session } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    fetch("/api/orders")
      .then((r) => r.json())
      .then((d) => setOrders(d.orders ?? []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let cancelled = false;
    // `loading` starts as true (initial state), so we only need to flip
    // it back to false once the fetch resolves.
    fetch("/api/orders")
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) setOrders(d.orders ?? []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const selected = orders.find((o) => o.id === selectedId);

  async function cancelOrder(id: string) {
    const res = await fetch(`/api/orders/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: 4 }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "No se pudo cancelar.");
      return;
    }
    toast.success("Pedido cancelado.");
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: 4 } : o)));
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">📋 Mis pedidos</h2>
          <p className="text-sm text-muted-foreground">
            {session?.user?.role === "VENDEDOR"
              ? "Pedidos de tu puesto"
              : session?.user?.role === "ADMIN"
              ? "Todos los pedidos"
              : "Tus pedidos recientes"}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={load}>
          ↻ Actualizar
        </Button>
      </div>

      {loading ? (
        <p className="text-muted-foreground">Cargando…</p>
      ) : orders.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-5xl mb-3">📭</div>
          <p className="text-muted-foreground">No tienes pedidos todavía.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => {
            const st = ORDER_STATUS_LABELS[o.status];
            return (
              <Card
                key={o.id}
                className="p-4 cursor-pointer hover:shadow-md transition"
                onClick={() => setSelectedId(o.id)}
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <div className="font-bold">
                      {o.store?.emoji} {o.store?.name}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {new Date(o.createdAt).toLocaleString("es-MX", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className="inline-block px-2.5 py-1 rounded-full text-xs font-bold"
                      style={{
                        background: `${st.color}20`,
                        color: st.color,
                      }}
                    >
                      {st.label}
                    </span>
                    <div className="font-extrabold mt-1">${o.total}</div>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground mt-2">
                  {o.items.map((it) => `${it.quantity}× ${it.name}`).join(", ")}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Tracking dialog */}
      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelectedId(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Seguimiento del pedido</DialogTitle>
            <DialogDescription>
              {selected?.store?.emoji} {selected?.store?.name} · ${selected?.total}
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              {/* Timeline */}
              <div className="space-y-0">
                {TIMELINE.map((step, i) => {
                  const done = selected.status >= step.status && selected.status !== 4;
                  const current = selected.status === step.status;
                  const isLast = i === TIMELINE.length - 1;
                  return (
                    <div key={step.status} className="flex gap-3 relative">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center text-base ${
                            done
                              ? "bg-[#2e8b66] text-white"
                              : current
                              ? "bg-[#17493a] text-white ring-4 ring-[#17493a]/20"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {step.icon}
                        </div>
                        {!isLast && (
                          <div
                            className={`w-0.5 flex-1 my-1 ${
                              done ? "bg-[#2e8b66]" : "bg-border"
                            }`}
                            style={{ minHeight: 20 }}
                          />
                        )}
                      </div>
                      <div className={`pb-4 ${current ? "font-bold text-[#17493a]" : done ? "" : "text-muted-foreground"}`}>
                        <div className="text-sm">{step.label}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {selected.status === 4 && (
                <div className="bg-destructive/10 text-destructive rounded-lg p-3 text-sm font-semibold">
                  ❌ Pedido cancelado.
                </div>
              )}
              {selected.status === 0 && session?.user?.role === "CLIENTE" && (
                <Button variant="outline" className="w-full text-destructive" onClick={() => cancelOrder(selected.id)}>
                  Cancelar pedido
                </Button>
              )}
              {selected.status === 3 && (
                <div className="bg-[#2e8b66]/10 text-[#2e8b66] rounded-lg p-3 text-sm font-semibold flex items-center gap-2">
                  📦 ¡Tu pedido está listo! Pasa a recogerlo.
                </div>
              )}

              {/* Items */}
              <div className="bg-muted/40 rounded-lg p-3 space-y-1.5">
                {selected.items.map((it) => (
                  <div key={it.id} className="flex justify-between text-sm">
                    <span>{it.emoji} {it.quantity}× {it.name}</span>
                    <span className="font-semibold">${it.price * it.quantity}</span>
                  </div>
                ))}
              </div>

              {selected.notes && (
                <div className="text-xs text-muted-foreground">
                  <span className="font-semibold">Notas: </span>
                  {selected.notes}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
