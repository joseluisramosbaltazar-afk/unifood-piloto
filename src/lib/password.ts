// lib/password.ts
// Password hashing using Node's built-in `crypto` (scrypt).
// No external dependencies, no plaintext storage, no hardcoded keys.

import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

// Salt length in bytes — 16 bytes (128 bits) is the OWASP recommendation.
const SALT_LEN = 16;
// scrypt key length in bytes — 32 bytes (256 bits) output.
const KEY_LEN = 32;
// scrypt cost parameters — N=16384, r=8, p=1 (OWASP 2023 minimums).
const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;

/**
 * Hash a plaintext password using scrypt + per-user salt.
 * Returns `${saltHex}:${hashHex}` for storage.
 */
export function hashPassword(plaintext: string): string {
  if (!plaintext || typeof plaintext !== "string") {
    throw new Error("password: invalid input");
  }
  const salt = randomBytes(SALT_LEN);
  const hash = scryptSync(plaintext, salt, KEY_LEN, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
    maxmem: 64 * 1024 * 1024,
  });
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

/**
 * Verify a plaintext password against a stored `${saltHex}:${hashHex}` hash.
 * Uses a constant-time comparison to avoid timing attacks.
 */
export function verifyPassword(plaintext: string, stored: string): boolean {
  if (!plaintext || !stored || typeof stored !== "string") return false;
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [saltHex, hashHex] = parts;
  let salt: Buffer;
  let expected: Buffer;
  try {
    salt = Buffer.from(saltHex, "hex");
    expected = Buffer.from(hashHex, "hex");
  } catch {
    return false;
  }
  if (salt.length === 0 || expected.length === 0) return false;
  const computed = scryptSync(plaintext, salt, KEY_LEN, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
    maxmem: 64 * 1024 * 1024,
  });
  if (computed.length !== expected.length) return false;
  return timingSafeEqual(computed, expected);
}

// ===== Password policy (server-side enforcement) =====

export interface PasswordPolicyResult {
  ok: boolean;
  errors: string[];
}

const SPECIALS = /[^A-Za-z0-9]/;

export function getPasswordPolicy() {
  return {
    minLength: Number(process.env.PASSWORD_MIN_LENGTH ?? "8"),
    maxLength: Number(process.env.PASSWORD_MAX_LENGTH ?? "64"),
    requireUppercase: true,
    requireLowercase: true,
    requireDigit: true,
    requireSpecial: true,
  };
}

/**
 * Validate a password against the server-side policy.
 * Returns ok=true when all rules pass.
 */
export function validatePasswordPolicy(plaintext: string): PasswordPolicyResult {
  const policy = getPasswordPolicy();
  const errors: string[] = [];
  if (typeof plaintext !== "string") {
    return { ok: false, errors: ["La contraseña es obligatoria."] };
  }
  if (plaintext.length < policy.minLength) {
    errors.push(`Mínimo ${policy.minLength} caracteres.`);
  }
  if (plaintext.length > policy.maxLength) {
    errors.push(`Máximo ${policy.maxLength} caracteres.`);
  }
  if (policy.requireUppercase && !/[A-Z]/.test(plaintext)) {
    errors.push("Al menos una mayúscula.");
  }
  if (policy.requireLowercase && !/[a-z]/.test(plaintext)) {
    errors.push("Al menos una minúscula.");
  }
  if (policy.requireDigit && !/\d/.test(plaintext)) {
    errors.push("Al menos un número.");
  }
  if (policy.requireSpecial && !SPECIALS.test(plaintext)) {
    errors.push("Al menos un carácter especial (¡!@#$%&*?_-).");
  }
  // Reject passwords containing the user's email-ish substring is done at the
  // caller level (we don't have the email here).
  return { ok: errors.length === 0, errors };
}
