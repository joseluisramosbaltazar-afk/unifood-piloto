// src/components/app/views/CartView.tsx
"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/components/app/CartContext";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import type { ViewId } from "@/components/app/types";

export function CartView({ onNavigate }: { onNavigate: (v: ViewId) => void }) {
  const cart = useCart();
  const router = useRouter();
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (cart.lines.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-6xl mb-4">🛒</div>
        <h2 className="text-xl font-bold">Tu carrito está vacío</h2>
        <p className="text-muted-foreground mt-1">
          Explora los puestos y añade productos para empezar.
        </p>
        <Button className="mt-4" onClick={() => onNavigate("explorar")}>
          Explorar productos
        </Button>
      </div>
    );
  }

  async function checkout() {
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeId: cart.storeId,
          items: cart.lines.map((l) => ({
            productId: l.product.id,
            quantity: l.quantity,
          })),
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "No se pudo crear el pedido.");
        return;
      }
      toast.success("¡Pedido creado! 🚀");
      cart.clear();
      setNotes("");
      onNavigate("pedidos");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold">🛒 Tu carrito</h2>
        <p className="text-sm text-muted-foreground">
          {cart.totalItems} artículo{cart.totalItems !== 1 ? "s" : ""}
        </p>
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-6 items-start">
        {/* Lines */}
        <div className="space-y-3">
          {cart.lines.map((line) => (
            <Card key={line.product.id} className="p-3 flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                style={{ background: line.product.color }}
              >
                {line.product.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold truncate">{line.product.name}</h4>
                <p className="text-xs text-muted-foreground">${line.product.price} c/u</p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 w-8 p-0"
                  onClick={() => cart.decrement(line.product.id)}
                >
                  −
                </Button>
                <span className="font-bold w-6 text-center">{line.quantity}</span>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 w-8 p-0"
                  onClick={() => cart.increment(line.product.id)}
                >
                  +
                </Button>
              </div>
              <div className="font-extrabold w-20 text-right">
                ${line.product.price * line.quantity}
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive"
                onClick={() => cart.remove(line.product.id)}
              >
                ✕
              </Button>
            </Card>
          ))}
        </div>

        {/* Summary */}
        <Card className="p-5 sticky top-20">
          <h3 className="font-bold text-lg">Resumen</h3>
          <div className="mt-3 space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Artículos</span>
              <span>{cart.totalItems}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>${cart.totalPrice}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Servicio</span>
              <span className="text-[#2e8b66] font-semibold">Gratis</span>
            </div>
          </div>

          <div className="mt-4">
            <label className="text-xs font-semibold text-muted-foreground">
              Notas para el puesto (opcional)
            </label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={280}
              placeholder="Ej. sin cebolla, extra limón…"
              className="mt-1 text-sm"
            />
          </div>

          <div className="flex justify-between font-extrabold text-lg mt-4 pt-3 border-t border-dashed">
            <span>Total</span>
            <span>${cart.totalPrice}</span>
          </div>

          <Button
            className="w-full mt-4"
            disabled={submitting}
            onClick={checkout}
          >
            {submitting ? "Enviando…" : "Confirmar pedido 🚀"}
          </Button>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            El total se recalcula en el servidor. Pago contra entrega.
          </p>
        </Card>
      </div>
    </div>
  );
}
