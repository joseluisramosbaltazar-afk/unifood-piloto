// src/components/app/Header.tsx
"use client";

import { signOut, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/components/app/CartContext";
import type { ViewId } from "@/components/app/types";

interface HeaderProps {
  active: ViewId;
  onNavigate: (v: ViewId) => void;
}

const NAV_ITEMS: { id: ViewId; label: string; icon: string; roles: ("CLIENTE" | "VENDEDOR" | "ADMIN")[] }[] = [
  { id: "inicio", label: "Inicio", icon: "🏠", roles: ["CLIENTE", "VENDEDOR", "ADMIN"] },
  { id: "explorar", label: "Explorar", icon: "🧭", roles: ["CLIENTE", "VENDEDOR", "ADMIN"] },
  { id: "carrito", label: "Carrito", icon: "🛒", roles: ["CLIENTE", "VENDEDOR", "ADMIN"] },
  { id: "pedidos", label: "Mis pedidos", icon: "📋", roles: ["CLIENTE", "VENDEDOR", "ADMIN"] },
  { id: "vendedor", label: "Panel vendedor", icon: "🛠️", roles: ["VENDEDOR", "ADMIN"] },
  { id: "perfil", label: "Mi perfil", icon: "👤", roles: ["CLIENTE", "VENDEDOR", "ADMIN"] },
  { id: "backups", label: "Copias", icon: "💾", roles: ["ADMIN"] },
];

export function Header({ active, onNavigate }: HeaderProps) {
  const { data: session } = useSession();
  const cart = useCart();
  const role = (session?.user?.role ?? "CLIENTE") as "CLIENTE" | "VENDEDOR" | "ADMIN";

  const visibleItems = NAV_ITEMS.filter((i) => i.roles.includes(role));

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-border">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3 flex-wrap">
        {/* Logo */}
        <button
          onClick={() => onNavigate("inicio")}
          className="flex items-center gap-2 cursor-pointer"
        >
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#17493a] to-[#c99e4e] flex items-center justify-center text-lg shadow">
            🍔
          </div>
          <span className="text-xl font-extrabold tracking-tight text-[#17493a]">
            UNI<span className="text-[#c99e4e]">FOOD</span>
          </span>
        </button>

        {/* Nav */}
        <nav className="flex gap-1 ml-auto flex-wrap">
          {visibleItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`px-3 py-1.5 rounded-full text-sm font-semibold transition ${
                active === item.id
                  ? "bg-[#17493a] text-white"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              <span className="mr-1">{item.icon}</span>
              <span className="hidden sm:inline">{item.label}</span>
              {item.id === "carrito" && cart.totalItems > 0 && (
                <span className="ml-1.5 inline-flex items-center justify-center min-w-5 h-5 px-1 text-xs rounded-full bg-[#c99e4e] text-[#17493a]">
                  {cart.totalItems}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* User */}
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="hidden md:inline-flex">
            {role === "ADMIN" ? "Admin" : role === "VENDEDOR" ? "Vendedor" : "Cliente"}
          </Badge>
          <span className="text-sm text-muted-foreground hidden md:inline">
            {session?.user?.name}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => signOut({ callbackUrl: "/" })}
          >
            Salir
          </Button>
        </div>
      </div>
    </header>
  );
}
