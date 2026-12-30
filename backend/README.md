# API

Express, TypeScript, Prisma and PostgreSQL. See the [main README](../README.md) for setup and deployment, and [`src/docs/api.md`](src/docs/api.md) for every endpoint.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start with reload on change |
| `npm run build`, `npm start` | Compile, then run the compiled server |
| `npm run prisma:deploy` | Apply migrations to a database |
| `npm run prisma:migrate` | Create a migration while developing |
| `npm run prisma:seed` | Add the first admin, categories, types, amenities and locations. Safe to run again |
| `npm run prisma:seed:demo` | Fill the site with sample content: 19 listings with photos, inquiries, visits, reviews and page texts. `-- --remove` takes it away |
| `npm run lint`, `npm run typecheck`, `npm test` | Checks |

The seed keeps an existing admin's password. To replace it with `ADMIN_PASSWORD`, run it with `ADMIN_RESET_PASSWORD=true`.

Tests need a local database whose name contains `test`, in `TEST_DATABASE_URL`. They erase it.

## How it is put together

A request passes through the router, sign-in and role checks, Zod validation, a thin controller, and a service that holds the rules and talks to Prisma. Answers always look like `{ success, message, data, meta? }`; failures like `{ success: false, message, errors? }`.

- `src/app.ts` builds the Express app. `src/server.ts` runs it as a server, `api/index.ts` as a Vercel function.
- `/api/v1/admin/*` needs a signed-in admin. `/api/v1/admin/admins*` needs the `SUPER_ADMIN` role.
- In production the server refuses to start without `DATABASE_URL` and a `JWT_SECRET` of at least 32 characters.
- Without `BLOB_READ_WRITE_TOKEN` photos are kept in `uploads/` and served from `/uploads`. On Vercel, which has no lasting disk, uploads then answer 503. In development the same folder is used when Vercel Blob refuses the token. Photos uploaded to Cloudinary before the move keep their address; deleting one removes only its database row.
- Public answers are kept in memory for 60 seconds and dropped at once when an admin changes something. This works for one running copy; with several, set `CACHE_SECONDS=0`.
