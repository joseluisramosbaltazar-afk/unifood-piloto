// lib/auth.ts
// NextAuth configuration with a Credentials provider backed by our DB.
// No third-party providers, no hardcoded API keys — passwords are verified
// against scrypt hashes stored in the database.

import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { loginSchema } from "@/lib/validation";
import { rateLimit, clientIp } from "@/lib/ratelimit";

export const authOptions: NextAuthOptions = {
  // NEXTAUTH_SECRET is read from the environment. If missing, NextAuth will
  // refuse to run — never fall back to a hardcoded default in code.
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: Number(process.env.SESSION_MAX_AGE ?? "28800"),
  },
  jwt: {
    maxAge: Number(process.env.SESSION_MAX_AGE ?? "28800"),
  },
  pages: {
    // We render our own auth UI inside the single `/` route, so we don't
    // redirect to NextAuth's hosted pages.
    signIn: "/",
  },
  providers: [
    CredentialsProvider({
      name: "UNIFOOD",
      credentials: {
        email: { label: "Correo", type: "email" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(raw, req) {
        // Validate input on the server before touching the DB.
        const parsed = loginSchema.safeParse({
          email: raw?.email ?? "",
          password: raw?.password ?? "",
        });
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        // Freno a fuerza bruta: 10 intentos / 15 min por correo+IP.
        const ip = clientIp({ headers: new Headers(req?.headers as Record<string, string> | undefined) });
        if (!rateLimit(`login:${email}:${ip}`, 10, 15 * 60 * 1000)) return null;

        const user = await db.user.findUnique({
          where: { email },
          select: {
            id: true,
            email: true,
            name: true,
            passwordHash: true,
            role: true,
            storeId: true,
          },
        });
        // Always run a verification even if the user doesn't exist, to avoid
        // timing-based user enumeration. verifyPassword returns false quickly
        // for a malformed stored hash.
        const ok = user
          ? verifyPassword(password, user.passwordHash)
          : verifyPassword(password, "00:00");
        if (!user || !ok) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          // Pass role + storeId through to the JWT via the callback below.
          role: user.role,
          storeId: user.storeId ?? "",
        } as unknown as {
          id: string;
          email: string;
          name: string;
          role: string;
          storeId: string;
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        // user is the object returned by authorize()
        const u = user as unknown as {
          id: string;
          role: string;
          storeId: string;
        };
        token.id = u.id;
        token.role = u.role;
        token.storeId = u.storeId;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        // Attach role/storeId/userId to the client-visible session.
        (session.user as { id?: string }).id = token.id as string | undefined;
        (session.user as { role?: string }).role = token.role as
          | string
          | undefined;
        (session.user as { storeId?: string }).storeId = token.storeId as
          | string
          | undefined;
      }
      return session;
    },
  },
};

// Type augmentation so `session.user.role` is typed correctly.
declare module "next-auth" {
  interface Session {
    user: {
      id?: string;
      name?: string | null;
      email?: string | null;
      role?: string;
      storeId?: string;
    };
  }
  interface User {
    role?: string;
    storeId?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: string;
    storeId?: string;
  }
}
