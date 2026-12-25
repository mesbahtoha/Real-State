# Real Estate Management Platform — Backend

Production-ready Express + TypeScript + Prisma + PostgreSQL REST API.

## Quick start

```bash
cp .env.example .env   # fill in real values (demo values are in .env by default)
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```

Health check: `GET http://localhost:5000/health`
API base: `http://localhost:5000/api/v1`

## Scripts

- `npm run dev` — dev server (tsx watch)
- `npm run build` / `npm start` — compile + run
- `npm run prisma:migrate` — `prisma migrate dev`
- `npm run prisma:deploy` — `prisma migrate deploy` (production)
- `npm run prisma:seed` — seed admin + taxonomy + locations
- `npm run typecheck` — `tsc --noEmit`

## Auth

- `POST /api/v1/auth/login` → `{ admin, accessToken }`, also sets HTTP-only cookie.
- Send `Authorization: Bearer <token>` or rely on cookie.
- All `/api/v1/admin/*` require admin JWT with role `SUPER_ADMIN | ADMIN | EDITOR`.
- `/api/v1/admin/admins*` require `SUPER_ADMIN`.

## Structure

Layered: Router → auth/role → Zod validation → Controller (thin) → Service (business + Prisma) → PostgreSQL.
Consistent `{ success, message, data, meta? }` responses, centralized `AppError` + Prisma error mapping.

See `src/docs/api.md` for full endpoint reference.
