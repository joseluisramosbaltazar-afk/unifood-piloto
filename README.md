# UNIFOOD · Pedidos FCAM (prueba piloto)

Next.js 16 + TypeScript + Prisma (**PostgreSQL**) + NextAuth + Tailwind/shadcn.

## Roles
- **CLIENTE**: se registra solo, explora puestos, pide, cancela pedidos pendientes.
- **VENDEDOR**: gestiona pedidos de su puesto, abre/cierra el puesto, edita precios y agota/reactiva productos, agrega productos.
- **ADMIN**: ve todos los pedidos y genera copias de seguridad.

## Puesta en marcha local
1. `bun install` (o `npm install`)
2. Copia `.env.local.example` → `.env.local` y llena **todo** (DATABASE_URL de Postgres, NEXTAUTH_SECRET, SEED_*).
3. `bun run db:push` — crea las tablas.
4. `bun run db:seed` — crea los 3 puestos, el menú inicial y las cuentas de admin/vendedores con TUS contraseñas.
5. `bun run dev` → http://localhost:3000

## Publicar (Vercel + Neon)
1. Base de datos en Neon → copia su `DATABASE_URL`.
2. Corre `db:push` y `db:seed` desde tu computadora apuntando a esa URL.
3. Sube el repo a GitHub e impórtalo en Vercel.
4. Variables en Vercel: `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL` (la URL de Vercel), `SESSION_MAX_AGE` (y opcional `ALLOWED_EMAIL_DOMAINS`). **No** pongas las `SEED_*` en Vercel.
5. Despliega y prueba con una cuenta de cada rol.

Nota: el plan Hobby de Vercel es solo para uso personal/no comercial.

## Limitaciones conocidas del piloto
- Sin recuperación de contraseña ni verificación de correo (el admin puede restablecer en la BD).
- El límite de intentos de login/registro es en memoria (parcial en serverless).
- Las copias de seguridad en `/api/backup` se guardan en disco del servidor (efímero en Vercel); descárgalas al crearlas o usa los snapshots de Neon.
- Sin pagos: el cobro es al recoger.
