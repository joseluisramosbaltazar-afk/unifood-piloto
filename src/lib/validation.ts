// lib/validation.ts
// Server-side input validation. Every API route must run its request body
// through one of these schemas before touching the database.

import { z } from "zod";

// Email format — RFC-ish, plus we normalize to lowercase.
export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email({ message: "Correo inválido." })
  .max(254, { message: "Correo demasiado largo." });

// Name: 2–60 chars, letters (incl. accents), spaces, hyphens, apostrophes.
export const nameSchema = z
  .string()
  .trim()
  .min(2, { message: "El nombre debe tener al menos 2 caracteres." })
  .max(60, { message: "El nombre no puede exceder 60 caracteres." })
  .regex(/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s'-]+$/, {
    message: "El nombre solo admite letras y espacios.",
  });

// Control number (FCAM student ID): 8–10 digits.
export const controlNumberSchema = z
  .string()
  .trim()
  .regex(/^\d{8,10}$/, {
    message: "El número de control debe tener 8-10 dígitos.",
  })
  .optional()
  .or(z.literal(""));

// Faculty: optional free text, 5–80 chars.
export const facultySchema = z
  .string()
  .trim()
  .max(80, { message: "Máximo 80 caracteres." })
  .optional()
  .or(z.literal(""));

// ===== Registration / login =====

export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: z.string().min(8).max(64),
  controlNumber: controlNumberSchema,
  faculty: facultySchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(256),
});

// ===== Profile updates =====

export const profileSchema = z.object({
  name: nameSchema,
  controlNumber: controlNumberSchema,
  faculty: facultySchema,
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1).max(256),
    newPassword: z.string().min(8).max(64),
  })
  .refine((d) => d.currentPassword !== d.newPassword, {
    message: "La nueva contraseña no puede ser igual a la actual.",
    path: ["newPassword"],
  });

// ===== Orders =====

// Single line in a cart: product + quantity.
export const cartItemSchema = z.object({
  productId: z.string().min(1).max(40),
  quantity: z.number().int().min(1).max(50),
});

export const createOrderSchema = z.object({
  storeId: z.string().min(1).max(40),
  items: z.array(cartItemSchema).min(1, { message: "El carrito está vacío." }).max(30),
  notes: z.string().trim().max(280, { message: "Notas máximo 280 caracteres." }).optional().or(z.literal("")),
});

// Order status transition: 0→1→2→3 allowed; 0/1/2→4 (cancel) allowed.
export const orderStatusSchema = z.union([
  z.literal(1), // aceptado
  z.literal(2), // en preparación
  z.literal(3), // listo
  z.literal(4), // cancelado
]);

// ===== IDs in path params =====
export const cuidParamSchema = z.string().min(1).max(40).regex(/^[A-Za-z0-9_-]+$/);

// ===== Backup request =====
export const backupSchema = z.object({
  // Optional format; for now we only support "json".
  format: z.literal("json").default("json"),
});

// ===== Vendor: menu management =====
export const productSchema = z.object({
  name: z.string().trim().min(2).max(80),
  desc: z.string().trim().max(200).default(""),
  emoji: z.string().trim().min(1).max(8).default("🍽️"),
  price: z.number().int().min(1).max(5000),
  category: z.string().trim().min(2).max(30).default("comidas"),
  popular: z.boolean().default(false),
  available: z.boolean().default(true),
});
export const productPatchSchema = productSchema.partial();
export const storePatchSchema = z.object({ isOpen: z.boolean() });
