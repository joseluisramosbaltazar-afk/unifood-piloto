// src/components/app/views/ExploreView.tsx
"use client";

import { useEffect, useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/components/app/CartContext";
import { CATEGORIES, type Product, type Store } from "@/lib/types";
import { toast } from "sonner";

export function ExploreView() {
  const cart = useCart();
  const [stores, setStores] = useState<Store[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [storeFilter, setStoreFilter] = useState<string | null>(null);
  const [catFilter, setCatFilter] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/stores").then((r) => r.json()),
      fetch("/api/products").then((r) => r.json()),
    ]).then(([s, p]) => {
      setStores(s.stores ?? []);
      setProducts(p.products ?? []);
    });
  }, []);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (storeFilter && p.storeId !== storeFilter) return false;
      if (catFilter && p.category !== catFilter) return false;
      if (search.trim()) {
        if (!p.name.toLowerCase().includes(search.toLowerCase().trim())) return false;
      }
      return true;
    });
  }, [products, storeFilter, catFilter, search]);

  const activeStore = stores.find((s) => s.id === storeFilter);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">🧭 Explorar la plaza</h2>
        <p className="text-sm text-muted-foreground mt-1">
          {filtered.length} producto{filtered.length !== 1 ? "s" : ""}
          {activeStore ? ` · ${activeStore.name}` : ""}
        </p>
      </div>

      {/* Search */}
      <Input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Buscar producto…"
        className="max-w-md"
      />

      {/* Store filter */}
      <div className="flex gap-2 flex-wrap">
        <Button
          variant={storeFilter === null ? "default" : "outline"}
          size="sm"
          onClick={() => setStoreFilter(null)}
        >
          Todos los puestos
        </Button>
        {stores.map((s) => (
          <Button
            key={s.id}
            variant={storeFilter === s.id ? "default" : "outline"}
            size="sm"
            onClick={() => setStoreFilter(s.id)}
          >
            {s.emoji} {s.name}
          </Button>
        ))}
      </div>

      {/* Category filter */}
      <div className="flex gap-2 flex-wrap">
        <Button
          variant={catFilter === null ? "secondary" : "ghost"}
          size="sm"
          onClick={() => setCatFilter(null)}
        >
          Todas
        </Button>
        {CATEGORIES.map((c) => (
          <Button
            key={c.id}
            variant={catFilter === c.id ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setCatFilter(c.id)}
          >
            {c.emoji} {c.nombre}
          </Button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <p className="text-muted-foreground">No se encontraron productos.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((p) => (
            <Card key={p.id} className="overflow-hidden flex flex-col">
              <div
                className="h-24 flex items-center justify-center text-4xl relative"
                style={{ background: p.color }}
              >
                {p.emoji}
                {p.popular && (
                  <span className="absolute top-1.5 right-1.5 text-[10px] font-bold bg-[#c99e4e] text-[#17493a] px-2 py-0.5 rounded-full">
                    TOP
                  </span>
                )}
              </div>
              <div className="p-3 flex flex-col flex-1">
                <h4 className="text-sm font-bold leading-tight">{p.name}</h4>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2 flex-1">{p.desc}</p>
                <div className="flex items-center justify-between mt-3 gap-2">
                  <span className="font-extrabold">${p.price}</span>
                  <Button
                    size="sm"
                    className="bg-[#17493a] hover:bg-[#0f3227] text-xs px-3 h-8"
                    onClick={() => {
                      cart.add(p);
                      toast.success(`Añadido: ${p.name}`);
                    }}
                  >
                    + Añadir
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
