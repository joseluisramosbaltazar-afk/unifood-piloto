// src/lib/types.ts
// Shared client-side types for the UNIFOOD UI.

export type Role = "CLIENTE" | "VENDEDOR" | "ADMIN";

export interface Store {
  id: string;
  name: string;
  description: string;
  emoji: string;
  color: string;
  horario: string;
  prepTime: string;
  isOpen: boolean;
}

export interface Product {
  id: string;
  storeId: string;
  name: string;
  desc: string;
  emoji: string;
  color: string;
  price: number;
  category: string;
  popular: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  id: string;
  productId: string;
  name: string;
  emoji: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  storeId: string;
  status: number;
  total: number;
  notes: string | null;
  createdAt: string;
  items: OrderItem[];
  store?: { name: string; emoji: string };
  user?: { name: string; email: string };
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: Role;
  controlNumber: string | null;
  faculty: string | null;
  storeId: string | null;
  createdAt: string;
}

export const ORDER_STATUS_LABELS: Record<number, { label: string; color: string }> = {
  0: { label: "Pendiente", color: "#7a8089" },
  1: { label: "Aceptado", color: "#1f5fd6" },
  2: { label: "En preparación", color: "#c99e4e" },
  3: { label: "Listo", color: "#2e8b66" },
  4: { label: "Cancelado", color: "#e5484d" },
};

export const CATEGORIES: { id: string; nombre: string; emoji: string }[] = [
  { id: "comidas", nombre: "Comidas", emoji: "🍛" },
  { id: "desayunos", nombre: "Desayunos", emoji: "🍳" },
  { id: "rapida", nombre: "Comida rápida", emoji: "🍔" },
  { id: "tacos", nombre: "Tacos", emoji: "🌮" },
  { id: "bebidas", nombre: "Bebidas", emoji: "🥤" },
  { id: "snacks", nombre: "Snacks y postres", emoji: "🍩" },
];
