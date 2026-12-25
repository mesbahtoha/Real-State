# Real-State

A real estate website for Bangladesh: visitors search flats, houses, land and offices, see where a home sits in its building in 3D, and book a visit. Admins manage listings, photos, locations, inquiries and the site's content. Both the site and the admin area come in English and Bangla, with a light and a dark mode.

![Homepage](frontend/public/og.jpg)

| Folder | What it is | Built with |
| --- | --- | --- |
| [`frontend`](frontend) | Public site and admin area | Next.js 16, React 19, Tailwind CSS, Three.js |
| [`backend`](backend) | REST API | Express, Prisma, PostgreSQL, Cloudinary for photos |

## Run it on your computer

You need Node.js 22 or 24 and a PostgreSQL database.

```bash
# 1. API, on http://localhost:5000
cd backend
cp .env.example .env          # set DATABASE_URL, JWT_SECRET and ADMIN_PASSWORD
npm install
npm run prisma:deploy         # create the tables
npm run prisma:seed           # first admin, categories, locations
npm run prisma:seed:demo      # optional: sample listings, photos, reviews and texts
npm run dev

# 2. Site, on http://localhost:3000 (in a second terminal)
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

For everyday use, run `npm run build && npm start` in both folders instead of `npm run dev`: pages then open at once instead of being compiled on the first click.

Sign in at `/admin/login` with `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Remove the sample content with `npm run prisma:seed:demo -- --remove`.

## Deploy to Vercel

Create **two** Vercel projects from this repository, the API first. You also need a hosted PostgreSQL database (Neon, Supabase or similar).

**1. API.** Root Directory: `backend`. Leave the build settings as they are; `vercel.json` has them.

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | The database's pooled connection address |
| `JWT_SECRET` | At least 32 random characters: `openssl rand -hex 48` |
| `FRONTEND_URL` | The site's address, for example `https://example.com`. Separate several with commas |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | From the Cloudinary dashboard. The cloud name looks like `dx1ab2c3d` |
| `TRUST_PROXY` | `1` |

Create the tables and the first admin once, from your computer, with `DATABASE_URL` in `backend/.env` set to the database's **direct** (not pooled) address:

```bash
cd backend && npm run prisma:deploy && npm run prisma:seed
```

Run `npm run prisma:deploy` again whenever an update adds a migration.

**2. Site.** Root Directory: `frontend`. Vercel detects Next.js.

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | The API's address with `/api/v1`, for example `https://your-api.vercel.app/api/v1` |
| `NEXT_PUBLIC_SITE_URL` | The site's own address, for example `https://example.com` |

Then open `https://your-api.vercel.app/health`: it answers `"database":"up"` when the API is ready.

## Deploy with Docker

Works on any server with Docker, such as a VPS. This starts the database, the API and the site together:

```bash
cp .env.example .env          # fill in the passwords, the secret and your addresses
docker compose up -d --build
docker compose exec backend npm run prisma:seed
```

For HTTPS on your own domain, point the domain at the server, open ports 80 and 443, set `DOMAIN`, `SITE_URL` and `API_URL` in `.env` as described there, and start it with Caddy, which gets the certificate by itself:

```bash
docker compose -f docker-compose.yml -f docker-compose.https.yml up -d --build
```

With another reverse proxy (nginx, Traefik), set `TRUST_PROXY=1`. Admin sign-in needs HTTPS everywhere except on `localhost`.

Each folder also has its own `Dockerfile`, so the two parts can run separately on Render, Railway, Fly.io or similar.

## Deploy to Hostever or other cPanel hosting

Which way to use depends on the plan:

- **VPS:** use Docker, as above.
- **Shared hosting:** the plan needs **Setup Node.js App** in cPanel with Node.js 22 or 24. Ask support about that, and whether the server may connect out to your database (port 5432). If either answer is no, use a VPS or Vercel; you can still use a domain bought from them.

For shared hosting, keep the database on Neon or similar, and create its tables and the first admin from your computer as in the Vercel guide.

1. In cPanel, create a subdomain for the API, for example `api.example.com`, and turn on SSL for both addresses.
2. On GitHub, open **Actions → cPanel package → Run workflow** and enter both addresses. When it finishes, download `cpanel`; it holds `api.zip` and `site.zip`.
3. In **Setup Node.js App**, create two apps. Mode: Production. Startup file: `app.js`. Give each its own folder outside `public_html`, for example `estate-api` on `api.example.com` and `estate-site` on `example.com`.
4. Upload each zip to its app's folder with File Manager and extract it there, replacing the `app.js` that cPanel made. Do not press "Run NPM Install": everything is included.
5. Add the variables from the API table above to the API app (`TRUST_PROXY` is already set). The site app needs none; its addresses are inside the package.
6. Restart both apps and open `https://api.example.com/health`.

To update, run the workflow again, delete the `api` and `site` folders inside the two app folders, extract the new files and restart. Keep the `uploads` folder: without Cloudinary it holds your photos.

## Checks

```bash
cd backend  && npm run lint && npm run typecheck && npm test    # needs TEST_DATABASE_URL
cd frontend && npm run lint && npm run typecheck && npm test
cd frontend && npm run test:e2e                                  # needs built apps and E2E_DATABASE_URL
```

GitHub Actions runs all of them on every push. The end-to-end tests use a real browser on desktop and phone sizes, check every page for accessibility problems, and fail on any console error. **Never point the test databases at real data: the tests erase it.**
