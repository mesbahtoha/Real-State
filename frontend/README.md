# Site and admin area

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS and Three.js. See the [main README](../README.md) for setup and deployment.

## Where things are

| Path | Contents |
| --- | --- |
| `src/app/(public)` | Public pages, rendered on the server and refreshed at most every 60 seconds |
| `src/app/admin` | Sign-in page and dashboard, rendered in the browser |
| `src/components/scene` | The 3D neighbourhood on the homepage and the building on each listing |
| `src/components/ui` | Buttons, fields, dialogs and other shared parts |
| `src/lib/server-api.ts` | Every request the server makes to the API |
| `src/services` | Every request the browser makes to the API |
| `src/schemas` | Form rules, matching the API's own |
| `tests/unit`, `tests/e2e` | Vitest and Playwright tests |

## Good to know

- **Sessions.** Requests to `/auth` and `/admin` go through `/api/v1` on this site, which `next.config.mjs` forwards to the API. The session cookie is therefore first-party and works when the API has another domain. Public requests go straight to the API, so its rate limits see each visitor's own address.
- **Environment.** `NEXT_PUBLIC_*` and `API_INTERNAL_URL` are written into the build. Build again after changing them.
- **3D.** Three.js loads after the page is readable. It stops drawing off screen, stands still for visitors who ask for reduced motion, and drops its ambient movement on slow devices. Without WebGL, the category links and captions remain.
- **Listings without photos** get a drawing made from their own details, with the right floor lit.
- **Photos** are made smaller in the browser and sent one at a time, to stay within the 4.5 MB request limit on Vercel.
- **Colours and type** are set in `tailwind.config.ts` and `src/app/layout.tsx`.
