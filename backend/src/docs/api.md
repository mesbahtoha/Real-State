# API Reference — Real Estate Backend (`/api/v1`)

Base URL: `http://localhost:5000/api/v1`
Response envelope: `{ success, message, data, meta? }` where `meta = { page, limit, total, totalPages, hasNextPage, hasPreviousPage }` for lists.
Auth: `Authorization: Bearer <token>` (login also sets HTTP-only `accessToken` cookie).

## Health
- `GET /health` — public. `{ success, message, timestamp, database }`. Answers 503 when the database cannot be reached.

## Auth
- `POST /api/v1/auth/login` — public (rate-limited). Body `{ email, password }` → `{ admin, accessToken }`.
- `POST /api/v1/auth/logout` — clears the cookie; works with an expired session too.
- `GET /api/v1/auth/me` — auth → `{ admin }`.

## Properties (public)
- `GET /api/v1/properties?search=&category=&propertyType=&purpose=SALE&status=PUBLISHED&division=&district=&upazila=&area=&minPrice=&maxPrice=&minArea=&maxArea=&bedrooms=&bathrooms=&featured=true&sort=newest&page=1&limit=12`
  - Sort: `newest|oldest|price_asc|price_desc|area_asc|area_desc|popular`.
  - Only `PUBLISHED|SOLD|RENTED` are publicly visible.
- `GET /api/v1/properties/featured?limit=8`
- `GET /api/v1/properties/latest?limit=8`
- `GET /api/v1/properties/:slug/similar`
- `GET /api/v1/properties/:slug`
- `POST /api/v1/properties/:propertyId/view` — rate-limited, hashed-IP dedupe (1h).

## Properties (admin) — auth required
- `GET /api/v1/admin/properties?search=&status=&purpose=&categoryId=&isFeatured=&sort=&page=&limit=`
- `POST /api/v1/admin/properties` — Body: `title, categoryId, propertyTypeId, purpose, price?, priceType?, areaSqft?, bedrooms?, bathrooms?, balconies?, floorNumber?, totalFloors?, parkingSpaces?, facing?, yearBuilt?, address?, latitude?, longitude?, areaId?, isFeatured?, isVerified?, videoUrl?, seo*, amenityIds[]`.
- `GET /api/v1/admin/properties/:id`
- `PATCH /api/v1/admin/properties/:id` — only the fields sent change. Send `null` or `""` to clear an optional field. The same goes for every other `PATCH` below.
- `DELETE /api/v1/admin/properties/:id`
- `PATCH /api/v1/admin/properties/:id/publish`
- `PATCH /api/v1/admin/properties/:id/archive`
- `PATCH /api/v1/admin/properties/:id/status` — Body `{ status }`.
- Images (multipart `images`, JPEG/PNG/WEBP ≤5MB):
  - `POST /api/v1/admin/properties/:propertyId/images` — 413 when a file is too large, 503 when storage is not configured, 502 when the provider fails. The address is a Vercel Blob URL. Without Vercel Blob it is a path such as `/uploads/<id>.jpg`.
  - `PATCH /api/v1/admin/properties/:propertyId/images/reorder` — `{ orders: [{ id, sortOrder }] }`
  - `PATCH /api/v1/admin/properties/:propertyId/images/:imageId` — `{ altText?, isPrimary?, sortOrder? }`
  - `DELETE /api/v1/admin/properties/:propertyId/images/:imageId`

## Categories
- Public (counts include visible listings only): `GET /api/v1/categories`, `GET /api/v1/categories/:slug`, `GET /api/v1/categories/:slug/properties?page=&limit=`.
- Admin: `GET /api/v1/admin/categories`, `POST /api/v1/admin/categories`, `PATCH /api/v1/admin/categories/:id`, `DELETE /api/v1/admin/categories/:id`, `PATCH /api/v1/admin/categories/:id/toggle`.

## Property types
- Public: `GET /api/v1/property-types`.
- Admin: `GET /api/v1/admin/property-types`, `POST`, `PATCH /:id`, `DELETE /:id`.

## Amenities
- Public: `GET /api/v1/amenities`.
- Admin: `GET /api/v1/admin/amenities`, `POST`, `PATCH /:id`, `DELETE /:id`.

## Locations
- Public: `GET /api/v1/locations/divisions`, `GET /api/v1/locations/tree` (districts carry `propertyCount`), `GET /api/v1/locations/divisions/:divisionId/districts`, `GET /api/v1/locations/districts/:districtId/upazilas`, `GET /api/v1/locations/upazilas/:upazilaId/areas`, `GET /api/v1/locations/districts/:slug`.
- Admin: `POST/PATCH/DELETE /api/v1/admin/locations/divisions[/:id]`, `/districts`, `/upazilas`, `/areas`.

## Leads
- Public (rate-limited): `POST /api/v1/leads` `{ propertyId?, name, phone, email?, message?, source? }`, `POST /api/v1/leads/whatsapp-click` `{ propertyId? }`. Both return only `{ id, createdAt }`.
- Admin: `GET /api/v1/admin/leads?status=&propertyId=&page=&limit=`, `GET /:id`, `PATCH /:id/status` `{ status }`, `DELETE /:id`.

## Visit requests
- Public: `POST /api/v1/visit-requests` `{ propertyId?, name, phone, email?, preferredDate?, preferredTime?, message? }` → `{ id, createdAt }`.
- Admin: `GET /api/v1/admin/visit-requests`, `GET /:id`, `PATCH /:id/status`, `DELETE /:id`.

## Homepage CMS
- Public: `GET /api/v1/homepage` (enabled sections, ordered).
- `buttonUrl` is a path such as `/contact` or a full `http(s)` address.
- Admin: `GET /api/v1/admin/homepage`, `PATCH /api/v1/admin/homepage/sections/:sectionKey` `{ title?, subtitle?, description?, imageUrl?, buttonText?, buttonUrl?, isEnabled?, sortOrder? }`.

## Settings
- Public: `GET /api/v1/settings`, `GET /api/v1/settings/contact`, `GET /api/v1/settings/social`.
- Admin: `GET /api/v1/admin/settings`, `PATCH /api/v1/admin/settings`.
- Social (public): `GET /api/v1/social-links`. Admin: `GET/POST /api/v1/admin/social-links`, `PATCH/DELETE /api/v1/admin/social-links/:id`.

## Testimonials
- Public: `GET /api/v1/testimonials`. Admin: `GET /api/v1/admin/testimonials`, `POST`, `PATCH /:id`, `DELETE /:id`, `PATCH /:id/toggle`.

## FAQs
- Public: `GET /api/v1/faqs`. Admin: same pattern as testimonials under `/api/v1/admin/faqs`.

## SEO
- Public: `GET /api/v1/seo/:pageKey`. Admin: `GET /api/v1/admin/seo`, `PATCH /api/v1/admin/seo/:pageKey`.

## Media (admin)
- `GET /api/v1/admin/media?type=&page=&limit=`, `POST /api/v1/admin/media/upload` (multipart `files`), `DELETE /api/v1/admin/media/:id`.

## Dashboard / analytics / logs (admin)
- `GET /api/v1/admin/dashboard` — `{ properties:{...}, leads:{...}, visitRequests:{...} }`.
- `GET /api/v1/admin/analytics/overview` — `{ totalProperties, publishedProperties, featuredProperties, totalLeads, newLeads, totalVisitRequests }`.
- `GET /api/v1/admin/analytics/properties|leads|views`.
- `GET /api/v1/admin/activity-logs?adminId=&action=&entity=&entityId=&dateFrom=&dateTo=&page=&limit=`.
- `GET|POST|PATCH|DELETE /api/v1/admin/admins*` — SUPER_ADMIN only.

## Errors
- `400/401/403/404/409/413/422/429/500/502/503` with `{ success:false, message, errors? }`. Prisma `P2002→409`, `P2025→404`, `P2003→400`.
