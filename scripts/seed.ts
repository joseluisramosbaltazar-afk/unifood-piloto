// scripts/seed.ts
// Populate the database with the UNIFOOD catalog + demo accounts.
// Run with: bun run db:seed   (requiere las variables SEED_* en .env.local)

import { db } from "@/lib/db";
import { hashPassword, validatePasswordPolicy } from "@/lib/password";

async function main() {
  console.log("Seeding UNIFOOD database…");

  // ===== Stores =====
  const stores = await Promise.all([
    db.store.upsert({
      where: { id: "p1" },
      update: {},
      create: {
        id: "p1",
        name: "Comidas del Día",
        description:
          "Comida corrida casera, tacos de barbacoa y aguas frescas hechas al momento.",
        emoji: "🍲",
        color: "linear-gradient(135deg,#2e6b52,#17493a)",
        horario: "Lun a Vie · 8:00 – 16:00",
        prepTime: "10-15 min",
        isOpen: true,
      },
    }),
    db.store.upsert({
      where: { id: "p2" },
      update: {},
      create: {
        id: "p2",
        name: "Comida Rápida FCAM",
        description:
          "Tortas, hamburguesas, sándwiches y ensaladas para el antojo de todos los días.",
        emoji: "🍔",
        color: "linear-gradient(135deg,#3a3f47,#16181d)",
        horario: "Lun a Vie · 9:00 – 17:00",
        prepTime: "8-12 min",
        isOpen: true,
      },
    }),
    db.store.upsert({
      where: { id: "p3" },
      update: {},
      create: {
        id: "p3",
        name: "Juguería El Naranjo",
        description:
          "Jugos naturales, fruta picada, tostilocos, hielitos y café de olla.",
        emoji: "🧃",
        color: "linear-gradient(135deg,#7cc4a3,#2e8b66)",
        horario: "Lun a Vie · 7:30 – 15:30",
        prepTime: "5-8 min",
        isOpen: true,
      },
    }),
  ]);

  // ===== Products =====
  const products = [
    { id: "t1", storeId: "p1", name: "Tacos de barbacoa (orden de 3)", desc: "Tortilla de maíz con barbacoa de res, cebolla y cilantro.", emoji: "🌮", color: "linear-gradient(135deg,#f0e4c8,#e4d3a8)", price: 45, category: "tacos", popular: true },
    { id: "t2", storeId: "p1", name: "Omelette de jamón y queso", desc: "Tres huevos, jamón, queso manchego y pan tostado.", emoji: "🍳", color: "linear-gradient(135deg,#f3ead1,#e9dcae)", price: 38, category: "desayunos", popular: true },
    { id: "t3", storeId: "p1", name: "Chilaquiles verdes", desc: "Totopos con salsa verde, crema, queso y pollo deshebrado.", emoji: "🥘", color: "linear-gradient(135deg,#dcebd2,#c3ddb2)", price: 42, category: "desayunos", popular: false },
    { id: "t4", storeId: "p1", name: "Guisado del día + arroz", desc: "Plato fuerte casero con arroz, tortillas y agua fresca incluida.", emoji: "🍛", color: "linear-gradient(135deg,#eee3cc,#e2d2b0)", price: 50, category: "comidas", popular: true },
    { id: "t5", storeId: "p1", name: "Agua fresca natural 1L", desc: "Horchata, jamaica o limón con chía, hecha al momento.", emoji: "🥤", color: "linear-gradient(135deg,#dde8d5,#c5d8bc)", price: 25, category: "bebidas", popular: false },
    { id: "r1", storeId: "p2", name: "Torta cubana", desc: "Jamón, pierna, queso, aguacate, frijoles y chipotle.", emoji: "🥪", color: "linear-gradient(135deg,#f0e6c6,#e6d6a5)", price: 55, category: "rapida", popular: true },
    { id: "r2", storeId: "p2", name: "Sándwich de atún", desc: "Pan integral con atún, lechuga, jitomate y mayonesa.", emoji: "🥙", color: "linear-gradient(135deg,#e2eed4,#cbe3b4)", price: 42, category: "rapida", popular: false },
    { id: "r3", storeId: "p2", name: "Hamburguesa clásica", desc: "Carne de res, queso americano, lechuga y papas incluidas.", emoji: "🍔", color: "linear-gradient(135deg,#ecdfc6,#dfcda6)", price: 58, category: "rapida", popular: true },
    { id: "r4", storeId: "p2", name: "Ensalada César con pollo", desc: "Lechuga romana, pollo grill, aderezo césar y crotones.", emoji: "🥗", color: "linear-gradient(135deg,#dcecd8,#c2dec0)", price: 48, category: "comidas", popular: false },
    { id: "r5", storeId: "p2", name: "Refresco 600 ml", desc: "Coca-Cola, Sprite, Fanta o agua embotellada.", emoji: "🧋", color: "linear-gradient(135deg,#e5ddcb,#d5c8a8)", price: 20, category: "bebidas", popular: false },
    { id: "j1", storeId: "p3", name: "Jugo natural 500 ml", desc: "Naranja, zanahoria, betabel o verde con apio y espinaca.", emoji: "🧃", color: "linear-gradient(135deg,#f2e5bd,#e8d493)", price: 28, category: "bebidas", popular: true },
    { id: "j2", storeId: "p3", name: "Tosti-elote", desc: "Tostitos con elote, queso, crema, chile y limón.", emoji: "🌽", color: "linear-gradient(135deg,#f4e9c5,#ecda9e)", price: 35, category: "snacks", popular: false },
    { id: "j3", storeId: "p3", name: "Tostilocos", desc: "Tostitos con cueritos, jicama, pepino, chamoy y tajín.", emoji: "🥨", color: "linear-gradient(135deg,#eedcbd,#e3cb98)", price: 38, category: "snacks", popular: true },
    { id: "j4", storeId: "p3", name: "Hielitos con chamoy", desc: "Hielo raspado con chamoy, Miguelito y gomitas.", emoji: "🍧", color: "linear-gradient(135deg,#d8e6dc,#bcd6c8)", price: 25, category: "bebidas", popular: false },
    { id: "j5", storeId: "p3", name: "Fruta picada con chile", desc: "Sandía, mango, piña y pepino con chile en polvo y limón.", emoji: "🍉", color: "linear-gradient(135deg,#edd9c8,#e0c4ac)", price: 30, category: "snacks", popular: false },
    { id: "j6", storeId: "p3", name: "Café de olla", desc: "Café con canela y piloncillo, servido caliente.", emoji: "☕", color: "linear-gradient(135deg,#ecd9c9,#dbc0a8)", price: 22, category: "bebidas", popular: false },
  ];

  for (const p of products) {
    await db.product.upsert({
      where: { id: p.id },
      update: {},
      create: p,
    });
  }

  // ===== Cuentas =====
  // Las credenciales vienen de variables de entorno: nada de contraseñas en el código.
  // Ejemplo: SEED_ADMIN_EMAIL=... SEED_ADMIN_PASSWORD=... (ver README)
  function need(name: string): string {
    const v = process.env[name];
    if (!v) throw new Error(`Falta la variable ${name}.`);
    return v;
  }
  async function account(
    emailVar: string,
    passVar: string,
    name: string,
    role: "ADMIN" | "VENDEDOR" | "CLIENTE",
    storeId?: string
  ) {
    const email = need(emailVar).trim().toLowerCase();
    const password = need(passVar);
    const policy = validatePasswordPolicy(password);
    if (!policy.ok) throw new Error(`${passVar}: ${policy.errors.join(" ")}`);
    await db.user.upsert({
      where: { email },
      update: {}, // no pisa cuentas existentes
      create: { email, name, passwordHash: hashPassword(password), role, storeId },
    });
  }

  await account("SEED_ADMIN_EMAIL", "SEED_ADMIN_PASSWORD", "Administrador UNIFOOD", "ADMIN");
  await account("SEED_VENDOR1_EMAIL", "SEED_VENDOR1_PASSWORD", "Encargado · Comidas del Día", "VENDEDOR", "p1");
  await account("SEED_VENDOR2_EMAIL", "SEED_VENDOR2_PASSWORD", "Encargado · Comida Rápida FCAM", "VENDEDOR", "p2");
  await account("SEED_VENDOR3_EMAIL", "SEED_VENDOR3_PASSWORD", "Encargado · Juguería El Naranjo", "VENDEDOR", "p3");

  console.log("✓ Stores:", stores.length);
  console.log("✓ Products:", products.length);
  console.log("✓ Users: admin + 3 vendedores");
  console.log("Done.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
