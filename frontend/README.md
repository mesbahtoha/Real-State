# Site and admin area

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS and Three.js. See the [main README](../README.md) for setup and deployment.

## Where things are

| Path | Contents |
| --- | --- |
| `src/app/[lang]` | Public pages in both languages, rendered on the server and kept for up to 5 minutes, or until an admin changes something |
| `src/app/admin` | Sign-in page and dashboard, rendered in the browser |
| `src/proxy.ts` | Leads `/about` to the English page and `/bn/about` to the Bangla one |
| `src/i18n` | Languages: `bn.site.ts` and `bn.admin.ts` hold every Bangla text |
| `src/components/scene` | The 3D neighbourhood on the homepage and the building on each listing |
| `src/components/ui` | Buttons, fields, dialogs and other shared parts |
| `src/lib/server-api.ts` | Every request the server makes to the API |
| `src/services` | Every request the browser makes to the API |
| `src/schemas` | Form rules, matching the API's own |
| `tests/unit`, `tests/e2e` | Vitest and Playwright tests |

## Good to know

- **Sessions.** Requests to `/auth` and `/admin` go through `/api/v1` on this site, which `next.config.mjs` forwards to the API. The session cookie is therefore first-party and works when the API has another domain. Public requests go straight to the API, so its rate limits see each visitor's own address.
- **Languages.** Write interface text in English inside `t('…')` and add the Bangla to `src/i18n`, with `#` for any number. A unit test lists every text without a translation. Use `Link` from `components/ui/Link` on public pages so visitors stay in their language. What admins type, such as listing titles, is shown as typed.
- **Dark mode.** Follows the device until the visitor chooses. Use the named colours (`surface`, `ink`, `mist` and so on), which change by themselves.
- **Environment.** `NEXT_PUBLIC_*` and `API_INTERNAL_URL` are written into the build. Build again after changing them.
- **3D.** Three.js loads after the page is readable. It stops drawing off screen, stands still for visitors who ask for reduced motion, and drops its ambient movement on slow devices. Without WebGL, the category links and captions remain.
- **Listings without photos** get a drawing made from their own details, with the right floor lit.
- **Changes in the admin area** show on the site at once: after each one the browser calls `/api/revalidate`, which drops the kept pages.
- **Speed.** `npm run dev` compiles each page the first time it is opened. To judge how fast the site really is, run `npm run build` and `npm start`.
- **Sample photos** in `public/demo` are from [Unsplash](https://unsplash.com/license). Delete the folder once the sample content is gone.
- **Photos** are made smaller in the browser and sent one at a time, to stay within the 4.5 MB request limit on Vercel.
- **Colours and type** are set in `tailwind.config.ts` and `src/app/globals.css`, and the fonts in `src/components/layout/Document.tsx`.
