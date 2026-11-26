// src/app/page.tsx
// UNIFOOD — single-page app. Auth gate: if not signed in, show AuthCard.
// When signed in, show Header + active view. Cart state shared via CartProvider.

"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { AuthCard } from "@/components/auth/AuthCard";
import { Header } from "@/components/app/Header";
import { CartProvider } from "@/components/app/CartContext";
import { HomeView } from "@/components/app/views/HomeView";
import { ExploreView } from "@/components/app/views/ExploreView";
import { CartView } from "@/components/app/views/CartView";
import { OrdersView } from "@/components/app/views/OrdersView";
import { ProfileView } from "@/components/app/views/ProfileView";
import { VendorView } from "@/components/app/views/VendorView";
import { BackupView } from "@/components/app/views/BackupView";
import type { ViewId } from "@/components/app/types";

export default function Home() {
  const { data: session, status } = useSession();
  const [view, setView] = useState<ViewId>("inicio");

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#101d17] via-[#1c3329] to-[#24503d]">
        <div className="text-white text-center">
          <div className="inline-flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#17493a] to-[#c99e4e] flex items-center justify-center text-2xl shadow-lg animate-pulse">
              🍔
            </div>
            <div className="text-3xl font-extrabold">
              UNI<span className="text-[#c99e4e]">FOOD</span>
            </div>
          </div>
          <p className="text-white/60 text-sm">Cargando…</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return <AuthCard />;
  }

  const role = (session.user?.role ?? "CLIENTE") as "CLIENTE" | "VENDEDOR" | "ADMIN";

  // Role-based default view: vendors start on the vendor panel, admins on backups dashboard.
  const effectiveView: ViewId =
    view === "vendedor" && role === "CLIENTE"
      ? "inicio"
      : view === "backups" && role !== "ADMIN"
      ? "inicio"
      : view;

  return (
    <CartProvider>
      <div className="min-h-screen flex flex-col bg-background">
        <Header active={effectiveView} onNavigate={setView} />
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
          {effectiveView === "inicio" && <HomeView onNavigate={setView} />}
          {effectiveView === "explorar" && <ExploreView />}
          {effectiveView === "carrito" && <CartView onNavigate={setView} />}
          {effectiveView === "pedidos" && <OrdersView />}
          {effectiveView === "perfil" && <ProfileView />}
          {effectiveView === "vendedor" && (role === "VENDEDOR" || role === "ADMIN") && (
            <VendorView />
          )}
          {effectiveView === "backups" && role === "ADMIN" && <BackupView />}
        </main>
        <footer className="mt-auto border-t border-border bg-white">
          <div className="max-w-6xl mx-auto px-4 py-4 text-xs text-muted-foreground flex justify-between flex-wrap gap-2">
            <span>
              UNIFOOD · Plaza FCAM · Prueba piloto · <a href="/privacidad" className="underline">Aviso de privacidad</a>
            </span>
            <span>
              Dudas o fallas: avisa al equipo del piloto
            </span>
          </div>
        </footer>
      </div>
    </CartProvider>
  );
}
