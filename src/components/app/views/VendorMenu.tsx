// src/components/app/views/VendorMenu.tsx
// Gestión del menú para el vendedor: abrir/cerrar puesto, precio, disponibilidad, nuevo producto.
"use client";

import { useEffect, useState, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface P { id: string; name: string; emoji: string; price: number; available: boolean; category: string }

export function VendorMenu() {
  const [isOpen, setIsOpen] = useState(true);
  const [products, setProducts] = useState<P[]>([]);
  const [prices, setPrices] = useState<Record<string, string>>({});
  const [nw, setNw] = useState({ name: "", price: "", emoji: "🍽️", category: "comidas" });

  const load = useCallback(() => {
    fetch("/api/vendor/store").then((r) => r.json()).then((d) => {
      if (!d.store) return;
      setIsOpen(d.store.isOpen);
      setProducts(d.store.products);
      setPrices(Object.fromEntries(d.store.products.map((p: P) => [p.id, String(p.price)])));
    });
  }, []);
  useEffect(() => { load(); }, [load]);

  async function call(url: string, method: string, body: unknown, ok: string) {
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) { toast.error(data.error ?? "No se pudo guardar."); return false; }
    toast.success(ok); load(); return true;
  }

  async function addProduct() {
    const price = Number(nw.price);
    if (!nw.name.trim() || !Number.isInteger(price) || price < 1) { toast.error("Nombre y precio (entero) son obligatorios."); return; }
    if (await call("/api/vendor/products", "POST", { ...nw, price }, "Producto agregado.")) setNw({ ...nw, name: "", price: "" });
  }

  return (
    <Card className="p-4 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h3 className="font-bold">🍽️ Mi menú</h3>
        <Button size="sm" variant={isOpen ? "default" : "outline"} onClick={() => call("/api/vendor/store", "PATCH", { isOpen: !isOpen }, isOpen ? "Puesto cerrado." : "Puesto abierto.")}>
          {isOpen ? "🟢 Abierto — tocar para cerrar" : "🔴 Cerrado — tocar para abrir"}
        </Button>
      </div>
      <div className="space-y-2">
        {products.map((p) => (
          <div key={p.id} className="flex items-center gap-2 flex-wrap text-sm">
            <span className={`flex-1 min-w-[140px] ${p.available ? "" : "line-through text-muted-foreground"}`}>{p.emoji} {p.name}</span>
            <span>$</span>
            <Input className="w-20 h-8" inputMode="numeric" value={prices[p.id] ?? ""} onChange={(e) => setPrices({ ...prices, [p.id]: e.target.value })} />
            <Button size="sm" variant="outline" onClick={() => call(`/api/vendor/products/${p.id}`, "PATCH", { price: Number(prices[p.id]) }, "Precio actualizado.")}>Guardar</Button>
            <Button size="sm" variant="outline" onClick={() => call(`/api/vendor/products/${p.id}`, "PATCH", { available: !p.available }, p.available ? "Oculto del menú." : "Visible en el menú.")}>
              {p.available ? "Agotar" : "Reactivar"}
            </Button>
          </div>
        ))}
      </div>
      <div className="flex gap-2 flex-wrap pt-2 border-t">
        <Input className="w-16" value={nw.emoji} onChange={(e) => setNw({ ...nw, emoji: e.target.value })} />
        <Input className="flex-1 min-w-[140px]" placeholder="Nuevo producto" value={nw.name} onChange={(e) => setNw({ ...nw, name: e.target.value })} />
        <Input className="w-24" placeholder="Precio" inputMode="numeric" value={nw.price} onChange={(e) => setNw({ ...nw, price: e.target.value })} />
        <Button size="sm" onClick={addProduct}>Agregar</Button>
      </div>
    </Card>
  );
}
