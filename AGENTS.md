<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## GreenBasket Project Map & Agent Guide

### Repositories & URLs
- **Client:** `greenbasket/` → `https://greenbasket-alpha.vercel.app/`
- **Server:** `../greenbasket-server/` → `https://greenbasket-server-alpha.vercel.app/`

### Tech Stack
- **Client:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui on **Base UI** (`@base-ui/react`), Framer Motion, Recharts, Sonner (with Web Audio toast sounds in `lib/sound.ts`), BetterAuth + JWT plugin, Stripe, Cloudinary, MongoDB.
- **Server:** Express 5 (ESM), MongoDB driver 7, `jose` JWKS JWT verification (`verifyToken.js`), Stripe Checkout & Webhooks, Google Gemini AI (`@google/genai` in `aiAssistant.js`).

### Roles & Route Map
- **Public:** `/`, `/shop`, `/deals`, `/stores`, `/stores/[name]`, `/about`, `/login`, `/register`, `/success`, `/cancel`, `/fail`, `/order-confirmed`
- **Protected (via `proxy.ts`):** `/products/[id]` (login callback), `/dashboard/*`
- **Customer (`Customer` / legacy `Normal User`):** `/dashboard/customer`, `/dashboard/cart`, `/dashboard/checkout`, `/dashboard/my-orders`, `/dashboard/wishlist`, `/dashboard/profile`
- **Store Manager (`Store Manager`):** `/dashboard/manager`, `/dashboard/manager/my-store`, `/dashboard/manager/add-product`, `/dashboard/manager/orders`, `/dashboard/profile`
- **Admin (`Admin`):** `/dashboard/admin`, `/dashboard/admin/users`, `/dashboard/admin/managers`, `/dashboard/admin/transactions`, `/dashboard/profile`

### Backend Structure & API Endpoints (`../greenbasket-server/`)
- `index.js` — Express routes, MongoDB connection, role middlewares (`verifyAdmin`, `verifyManager`, `verifyCustomer` checking `isBlocked` & `isActive`).
- `verifyToken.js` — Verifies `Authorization: Bearer <jwt>` against BetterAuth JWKS (`${BETTER_AUTH_URL}/api/auth/jwks`).
- `aiAssistant.js` — Gemini Function Calling (`searchProducts`, `getStoreHighlights`) returning `{ reply, products }`.
- **Public:** `GET /`, `GET /products`, `GET /products/:id`, `GET /categories`, `GET /stores`, `GET /special-offers`, `GET /reviews/:productId`, `POST /ai/chat`
- **Auth (`verifyToken`):** `GET /cart`, `GET /orders`, `GET/POST/DELETE /favorites`, `POST /reviews`
- **Customer (`verifyCustomer`):** `POST/PATCH/DELETE /cart`, `DELETE /cart/clear/:email`, `POST /orders`, `PATCH /orders/:id/cancel` (restores stock), `POST /orders/verify-stripe`
- **Manager (`verifyManager`):** `POST/PATCH/DELETE /products` (scoped to `managerEmail`), `PATCH /orders/:id/status`
- **Admin (`verifyAdmin`):** `GET /admin/stats` (MongoDB Aggregation), `GET /admin/managers`, `PATCH /admin/managers/:id/status`, `GET /admin/users`, `PATCH /admin/users/:id/role`, `PATCH /admin/users/:id/block`
- **Stripe Webhook:** `POST /webhook` (raw body, requires `STRIPE_WEBHOOK_SECRET` + signature)

### Key Conventions & Gotchas
- **Base UI (shadcn v4):** Use `render` prop (never `asChild`). Add `nativeButton={false}` when rendering `<Link>` inside `<Button>` or `<SheetClose>`. Wrap `DropdownMenuLabel` inside `DropdownMenuGroup`. Add `gap-0 py-0` on `Card` for full-bleed images.
- **Next.js 16:** Route protection uses `proxy.ts` (not `middleware.ts`). After login, use `window.location.href` so fresh BetterAuth cookies reach `proxy.ts`.
- **Auth & JWT:** `lib/auth.ts` enforces `role.type: ["Customer", "Store Manager"]`. All private backend fetches send `authorization: Bearer <jwt>` via `tokenAccessClient()` or `tokenAccessServer()`.
- **Payments & Coupons:** Stripe (`app/api/checkout_sessions/route.ts`) and COD (`POST /orders`) both verify prices, stock, and coupons (`FRESH10`, `SAVE50`) server-side from MongoDB.
- **MongoDB Indexes:** `orders.transactionId` uses a unique `partialFilterExpression: { transactionId: { $type: "string" } }` so `null` COD orders don't collide.
- **Brand Palette & Dark Mode:** Forest `#003B2F`, Lime `#A6E22E`, Cream `#FAF7F0`, Green `#2FA84F`. Dark mode overrides live in `app/globals.css`.
- **Windows:** Use `npm.cmd` / `npx.cmd`. Keep code simple, readable, and beginner-friendly. Never commit `.env` files.
