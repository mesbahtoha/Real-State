# Real Estate Frontend

Next.js 14 (App Router) + TypeScript + Tailwind + TanStack Query + React Hook Form + Zod + Zustand + Axios.

## Setup

```bash
cp .env.example .env.local   # set NEXT_PUBLIC_API_URL to your backend
npm install
npm run dev
```

Backend must run at `http://localhost:5000` (see `NEXT_PUBLIC_API_URL`).

## Structure

- `src/app/(public)` — Home, Properties, Categories, Locations, About, Contact, FAQ
- `src/app/admin` — Login + protected Dashboard (properties, taxonomy, locations, leads, visits, homepage CMS, testimonials, FAQs, media, SEO, settings, activity logs)
- `src/components` — UI design system, layout, property, search, forms, admin
- `src/features` — TanStack Query hooks with predictable keys
- `src/services` — Axios service layer (no direct Axios in components)
- `src/stores` — Zustand client state (auth, UI)
- `src/schemas` — Zod validation mirroring backend
