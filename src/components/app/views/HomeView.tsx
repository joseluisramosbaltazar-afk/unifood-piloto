// src/components/app/views/HomeView.tsx
"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useCart } from "@/components/app/CartContext";
import { CATEGORIES, type Product, type Store } from "@/lib/types";
import { toast } from "sonner";
import { ViewId } from "@/components/app/types";

interface Props {
  onNavigate: (v: ViewId) => void;
}

export function HomeView({ onNavigate }: Props) {
  const cart = useCart();
  const [stores, setStores] = useState<Store[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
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

  const popular = products.filter((p) => p.popular).slice(0, 8);
  const searchResults = search.trim()
    ? products.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase().trim())
      )
    : null;

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="rounded-3xl p-8 md:p-10 text-white bg-gradient-to-br from-[#101d17] via-[#1c3329] to-[#24503d] relative overflow-hidden">
        <div className="relative z-10 max-w-xl">
          <h1 className="text-3xl md:text-4xl font-extrabold leading-tight">
            ¡Hola! <span className="text-[#c99e4e]">¿Qué se te antoja hoy?</span>
          </h1>
          <p className="mt-2 text-white/70 text-sm md:text-base">
            Pide en los puestos de la plaza FCAM y recoge tu comida sin filas.
          </p>
          <div className="mt-5 flex gap-2 bg-white rounded-full overflow-hidden p-1 max-w-md">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Busca tacos, jugos, hamburguesas…"
              className="border-0 focus-visible:ring-0"
            />
            <Button size="sm" className="rounded-full px-4">
              🔍
            </Button>
          </div>
        </div>
        <div className="absolute right-4 bottom-0 text-6xl opacity-20 select-none">
          🍔🌮🥤🍩
        </div>
      </div>

      {/* Search results override */}
      {searchResults ? (
        <section>
          <h2 className="text-xl font-bold mb-3">🔍 Resultados ({searchResults.length})</h2>
          {searchResults.length === 0 ? (
            <p className="text-muted-foreground">Sin coincidencias.</p>
          ) : (
            <ProductGrid products={searchResults} onAdd={(p) => { cart.add(p); toast.success(`Añadido: ${p.name}`); }} />
          )}
        </section>
      ) : (
        <>
          {/* Categories */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xl font-bold">Categorías</h2>
              <span className="text-sm text-muted-foreground">Toca para explorar</span>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  onClick={() => onNavigate("explorar")}
                  className="flex flex-col items-center gap-1 px-4 py-3 rounded-xl bg-white border-2 border-border hover:border-[#17493a] min-w-[96px] transition"
                >
                  <span className="text-2xl">{c.emoji}</span>
                  <span className="text-xs font-semibold">{c.nombre}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Promos */}
          <section>
            <h2 className="text-xl font-bold mb-3">🔥 Promociones de hoy</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { tag: "2x1 Martes", title: "Tacos de barbacoa", desc: "En Comidas del Día, todos los martes.", bg: "from-[#17493a] to-[#2e6b52]", emoji: "🌮" },
                { tag: "Combo estudiante", title: "Torta + refresco $55", desc: "Presenta tu credencial en Comida Rápida FCAM.", bg: "from-[#101d17] to-[#24352e]", emoji: "🥪" },
                { tag: "Juguería", title: "2 jugos naturales $40", desc: "Fruta fresca todos los días en El Naranjo.", bg: "from-[#2e8b66] to-[#1f6b4d]", emoji: "🧃" },
              ].map((p, i) => (
                <Card key={i} className={`p-5 text-white border-0 bg-gradient-to-br ${p.bg} relative overflow-hidden`}>
                  <Badge className="bg-white/25 text-white border-0">{p.tag}</Badge>
                  <h3 className="mt-2 text-lg font-extrabold">{p.title}</h3>
                  <p className="text-xs opacity-90 mt-1">{p.desc}</p>
                  <span className="absolute right-3 bottom-0 text-5xl opacity-30">{p.emoji}</span>
                </Card>
              ))}
            </div>
          </section>

          {/* Stores */}
          <section>
            <h2 className="text-xl font-bold mb-3">🏪 Puestos de la plaza</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {stores.map((s) => (
                <Card
                  key={s.id}
                  className="overflow-hidden cursor-pointer hover:shadow-lg transition"
                  onClick={() => onNavigate("explorar")}
                >
                  <div
                    className="h-28 flex items-center justify-center text-5xl relative"
                    style={{ background: s.color }}
                  >
                    {s.emoji}
                    {s.isOpen && (
                      <span className="absolute top-2 left-2 text-[10px] font-bold bg-[#2e8b66] text-white px-2 py-0.5 rounded-full">
                        Abierto
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold">{s.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{s.description}</p>
                    <div className="flex gap-3 mt-2 text-xs text-muted-foreground">
                      <span>🕒 {s.horario}</span>
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      ⏱ {s.prepTime}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </section>

          {/* Popular */}
          <section>
            <h2 className="text-xl font-bold mb-3">⭐ Los más pedidos</h2>
            <ProductGrid
              products={popular}
              onAdd={(p) => { cart.add(p); toast.success(`Añadido: ${p.name}`); }}
            />
          </section>
        </>
      )}
    </div>
  );
}

function ProductGrid({
  products,
  onAdd,
}: {
  products: Product[];
  onAdd: (p: Product) => void;
}) {
  if (products.length === 0) {
    return <p className="text-muted-foreground">No hay productos.</p>;
  }
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {products.map((p) => (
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
            <div className="flex items-center justify-between mt-3">
              <span className="font-extrabold">${p.price}</span>
              <Button
                size="sm"
                className="bg-[#17493a] hover:bg-[#0f3227] text-xs px-3 h-8"
                onClick={() => onAdd(p)}
              >
                + Añadir
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
