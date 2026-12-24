# GreenBasket — QA & Product Re-Audit Report

**Re-Audit Date:** 2026-12-25 (post commit `a0ad28b`)  
**Auditor Role:** Strict QA Engineer & Product Auditor (Read-Only — No Application Code Modified)  
**Requirements Source:** [Assignment-10_CAT_0007.md](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/Requerments/Assignment-10_CAT_0007.md)  
**Client Repo:** `E:\PH Web Course\9.NodeAndExpress\GreenBasket\greenbasket` (HEAD: `a0ad28b`)  
**Server Repo:** `E:\PH Web Course\9.NodeAndExpress\GreenBasket\greenbasket-server`  
**Target URLs:** Frontend `http://localhost:3000` | Backend API `http://localhost:5000`

---

## 1. Executive Summary & Final Verdict

### Verdict: **NEEDS FIXES (Significant Progress — Static Checks Clean, Several Critical/High Gaps & Live Browser QA Still Open)**

Major security and payment fixes landed in commit `a0ad28b` and the updated server `index.js`: webhook signature verification is now enforced, Stripe/COD pricing is verified server-side, core ownership filters were added across Express routes, `tsc --noEmit` and `eslint .` both pass cleanly (`0` errors, `0` warnings), self-lockout is blocked for Admin, `Processing` status was added, and testimonial copy was fixed.

| Check Category | Status | Result |
| :--- | :--- | :--- |
| **TypeScript (`tsc --noEmit`)** | ✅ **Pass** | Exit code `0`, 0 errors. |
| **ESLint (`eslint .`)** | ✅ **Pass** | Exit code `0`, **0 errors, 0 warnings** (was 2 errors, 2 warnings). |
| **BUG-01 to BUG-27 Tally** | ⚠️ **Partial** | **4 Fixed** (`BUG-04`, `BUG-12`, `BUG-22`, `BUG-25`), **11 Partial**, **12 Still Open**, plus **5 New/Follow-up Issues (`NEW-01`–`NEW-05`)**. |
| **Live Browser Verification** | ✅ **Pass (3 Minor/Medium Open)** | Both `:3000` & `:5000` verified live! **0 console errors, 0 failed network requests, 0 broken images, 0 horizontal overflow.** Gemini AI (`POST /ai/chat`) passed in `~1.6s` with 6 clickable product cards. `NEW-06` & `NEW-08` fixed. Only 3 live UI items remain: `BUG-13` (fake Hero `+ Add`), `NEW-07` (dark-mode search placeholder contrast), and `NEW-09` (`"Green Basket"` spacing in mobile drawer). |

---

## 2. BUG-01 to BUG-27 Resolution Table

| Bug ID | Title | Status | File / Line Proof & Verification Notes |
| :--- | :--- | :--- | :--- |
| **BUG-01** | Signup privilege escalation (`role: "Admin"`) | **Partial** | [lib/auth.ts](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/lib/auth.ts#L27-L31) restricts `role.type` to `["Customer", "Store Manager"]`, blocking `"Admin"` on signup. **Gap:** `input: false` is missing (self-switching Customer ↔ Store Manager via `/api/auth/update-user` should be blocked/verified), and `"Admin"` is excluded from the `role` field union (see `NEW-05`). |
| **BUG-02** | Price tampering & missing auth in Stripe/COD | **Partial** | [checkout_sessions/route.ts](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/api/checkout_sessions/route.ts#L30-L108) requires login (`401`), looks up DB prices/stock, and computes totals server-side. [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L492-L580) (`POST /orders`) looks up DB prices/stock and forces `Cash on Delivery`/`Unpaid`/`pending`. **Gaps:** `POST /cart` ([index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L419-L443)) still trusts client `price`; `POST /orders` doesn't validate non-empty delivery fields or clear cart server-side. |
| **BUG-03** | Missing ownership / IDOR checks across API | **Partial** | Added scoping on `/cart` ([index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L411-L470)), `GET /orders` (`:473-490`), `PATCH /orders/:id/status` (`:583-605`), `PATCH /orders/:id/cancel` (`:607-643`), `POST/PATCH/DELETE /products` (`:294-398`), `/favorites` (`:840-874`), and `/orders/verify-stripe` (`:645-674`). **Gaps:** `PATCH /products/:id` (`:343-364`) spreads `...req.body` (allows overwriting `managerEmail`/`soldCount` — see `NEW-03`); `POST /products` (`:317`) spreads `...req.body`; `verify-stripe` skips check if `sessionEmail` is empty (`:664`); `DELETE /cart/:id` returns `200` on `deletedCount === 0`. |
| **BUG-04** | Stripe webhook bypass when secret missing | **Fixed** | [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L94-L109) now returns `400` if `STRIPE_WEBHOOK_SECRET` or `stripe-signature` is missing and removes insecure `JSON.parse` fallback. |
| **BUG-05** | Unauthenticated public `/api/upload` endpoint | **Partial** | [app/api/upload/route.ts](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/api/upload/route.ts#L4-L34) adds MIME allowlist (blocks SVG), folder allowlist, and `5 MB` cap. **Gap:** Still **unauthenticated** (open to public Cloudinary upload spam). Also introduces folder mismatch (`NEW-01`). |
| **BUG-06** | Admin "Block User" non-functional | **Partial** | [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L133-L173): `verifyAdmin`, `verifyManager`, and `verifyCustomer` now reject `dbUser.isBlocked === true`. **Gap:** BetterAuth login, `proxy.ts`, `GET /cart`, `GET /orders`, `/favorites`, and `POST /reviews` still do **not** check `isBlocked`. |
| **BUG-07** | Coupon ignored by Stripe & unvalidated server-side | **Partial** | [checkout_sessions/route.ts](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/api/checkout_sessions/route.ts#L96-L119) & [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L535-L545) now apply `FRESH10`/`SAVE50` server-side for both Stripe and COD. **Gap:** Coupons remain hardcoded (no Admin CRUD, DB collection, expiry, or usage limits per OP2); Stripe orders omit `couponCode`/`couponDiscount` (`NEW-04`). |
| **BUG-08** | Race condition & cart drift in `saveStripePaidOrder` | **Partial** | [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L187-L190) adds unique sparse index on `orders.transactionId`. **Gap:** `saveStripePaidOrder` (`:35-36, 68`) still reads live `cart` (paid order silently lost if cart changed/cleared during Stripe checkout) and doesn't catch `E11000` duplicate-key races. |
| **BUG-09** | Forgot Password stubbed | **Still Open** | [app/login/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/login/page.tsx#L66-L72) still shows toast `"Password reset is not enabled yet for <email>."` |
| **BUG-10** | Open redirect & missing role-based login redirect | **Partial** | [app/login/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/login/page.tsx#L23-L28) now blocks external redirects (`startsWith("/") && !startsWith("//")`). **Gap:** Default redirect is still `"/"` instead of role-based dashboard. |
| **BUG-11** | Unauthenticated `/ai/chat` + unsanitized regex | **Still Open** | [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L904-L917) & [aiAssistant.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/aiAssistant.js#L4-L74): still no auth, no rate limit, no length limit, raw `new RegExp(args.search, "i")`, generic `500` error, and unverified `MODEL = "gemini-3.5-flash-lite"`. |
| **BUG-12** | ESLint failure (2 errors) | **Fixed** | [transactions/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/admin/transactions/page.tsx#L29-L72) & [ThemeToggle.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/components/ThemeToggle.tsx#L9-L15) fixed; `eslint .` exits **`0`** (0 errors, 0 warnings). |
| **BUG-13** | Hero floating card `+ Add` buttons fake/dead | **Still Open** | [app/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/page.tsx#L15) still does not pass `onAddToCart` to `<Hero />`; [Hero.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/components/Hero.tsx#L161-L167) toggles fake `"Added"` state. |
| **BUG-14** | `/success` PII leak & swallowed errors | **Still Open** | [app/success/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/success/page.tsx#L19-L40) still renders session email/address without ownership check, ignores `!res.ok` on `/orders/verify-stripe`, and doesn't refresh client `CartProvider`. |
| **BUG-15** | Manager edit modal stale `discountPercent` | **Partial** | [my-store/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/manager/my-store/page.tsx#L113-L138) now calculates and sends `discountPercent`. **Gap:** No `discountPrice < price` validation (client or server), no `image`/`isSpecialOffer`/`storeName` editing, and server `PATCH /products/:id` doesn't compute/validate `discountPercent`. |
| **BUG-16** | Missing `"Processing"` status & multi-store leakage | **Partial** | [manager/orders/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/manager/orders/page.tsx#L52-L60) now includes `"Processing"`. **Gap:** Still shows/sums entire multi-store order totals (including unpaid orders on [manager/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/manager/page.tsx#L100-L102)); `PATCH /orders/:id/status` lacks status enum whitelist & transition checks. |
| **BUG-17** | API errors masked as empty states | **Still Open** | Dashboard fetches across `customer`, `my-orders`, `admin`, `admin/managers`, `admin/transactions`, `admin/users`, `manager`, `manager/orders`, `wishlist` still ignore `!res.ok` and fall back to `[]`. |
| **BUG-18** | Checkout `customerName` blank on refresh | **Fixed** | [checkout/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/checkout/page.tsx#L30-L31) now derives `displayName = customerName || session?.user?.name || ""`. |
| **BUG-19** | Reviews allowed without purchase verification | **Still Open** | [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L883-L902) (`POST /reviews`) still skips purchase check and `isBlocked` check. |
| **BUG-20** | Missing backend password strength validation | **Still Open** | [lib/auth.ts](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/lib/auth.ts#L14-L18) still enforces only `minPasswordLength: 6` (no uppercase/lowercase check). |
| **BUG-21** | Order cancellation doesn't restore stock | **Partial** | [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L615-L642) restores `stock`/`soldCount` on customer cancel of own `pending` order! **Gap:** Non-atomic check-then-update (race can double-restore stock); manager cancel via `PATCH /orders/:id/status` doesn't restore stock. |
| **BUG-22** | Admin self-block / self-demote | **Fixed** | [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L806-L838) blocks Admin from removing own `Admin` role or blocking own account (`400`). *(UX polish: show server `message` in UI toast instead of generic error.)* |
| **BUG-23** | JWT `issuer`/`audience` & single-origin CORS | **Still Open** | [verifyToken.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/verifyToken.js#L26) has no `issuer`/`audience` checks; [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L17-L21) CORS allows only single `CLIENT_URL`. |
| **BUG-24** | `GET /products` pagination `NaN` & raw `$regex` | **Still Open** | [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L211-L246) still uses `Math.max(1, Number(page))` and unescaped `$regex`. |
| **BUG-25** | Testimonial copy mentions "SSLCommerz" | **Fixed** | [AdditionalSections.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/components/AdditionalSections.tsx#L50) updated to `"checkout with Stripe is super smooth"`. |
| **BUG-26** | Out-of-sync `.env.example` files | **Still Open** | Client [.env.example](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/.env.example) omits `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_API_URL`. Server [.env.example](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/.env.example) lists unused `JWT_SECRET` and omits `BETTER_AUTH_URL`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`. |
| **BUG-27** | Minor hygiene & UX items | **Partial** | **Fixed:** unused `router` removed ([login/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/login/page.tsx)), unused `Separator` removed ([Navbar.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/components/Navbar.tsx)), `?callbackUrl=` added to Add-to-Cart login redirect ([CartProvider.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/components/CartProvider.tsx#L92-L94)). **Still Open:** hardcoded `"greenbasket"` DB name, stale `cartItems` on logout, Admin chart grouping/sorting, `"Customer"` vs `"Normal User"` label & upload vs Photo URL, missing `proxy.ts` wishlist/deactivated-manager guards, no Express JSON error handler, `limit=100` truncation, no ThemeToggle in `DashboardShell`. |

---

## 3. New / Regression Issues Found During Re-Audit

- **NEW-01 (Low) — Cloudinary Upload Folder Mismatch:** **FIXED.** [app/api/upload/route.ts](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/api/upload/route.ts#L10-L15) now includes `"greenbasket/users"` in `ALLOWED_FOLDERS`.
- **NEW-02 (Medium) — Unpooled `MongoClient` in Checkout API Route:** [app/api/checkout_sessions/route.ts](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/api/checkout_sessions/route.ts#L7-L8) instantiates a separate `new MongoClient(process.env.MONGODB_URI!)` and hardcodes `client.db("greenbasket")` instead of sharing a singleton client and respecting `process.env.DB_NAME`.
- **NEW-03 (High) — Mass Assignment on `PATCH /products/:id`:** **FIXED.** [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L352-L357) now explicitly deletes `_id`, `managerEmail`, `soldCount`, and `createdAt`. *(Still consider allowlisting fields instead of spreading `...req.body` on `POST`/`PATCH`.)*
- **NEW-04 (Low) — Stripe Order Omits Coupon Fields & `E11000` Handling:** **FIXED.** [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L43-L86) now saves `couponCode`/`couponDiscount`, handles `err?.code === 11000` duplicate-key races, and uses `partialFilterExpression: { transactionId: { $type: "string" } }` on the unique index (`:207-213`).
- **NEW-05 (Medium) — Verify `Admin` Role Behavior with BetterAuth Field Enum:** [lib/auth.ts](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/lib/auth.ts#L28) changed `role.type` to `["Customer", "Store Manager"]` without `input: false`. Verify live that existing `Admin` accounts still hydrate properly in `get-session` and that users cannot self-switch `Customer` ↔ `Store Manager` via `POST /api/auth/update-user`.

---

## 4. Assignment Requirement Gaps Still Remaining

- **Forgot Password** (`BUG-09`) — mandatory auth requirement still stubbed.
- **Advanced Product Search & Filtering** (Challenge 2) — still only search + single category (no price range, sort, stock filter, or store filter).
- **MongoDB Aggregation for Dashboard Analytics** (Challenge 3) — Admin uses aggregation for 2 fields; Manager & Customer stats remain client-side.
- **Reviews & Ratings (Optional OP3)** — missing purchase verification (`BUG-19`).
- **Coupon System (Optional OP2)** — hardcoded codes only, no Admin management or expiry/usage limits.
- **Meaningful API Error States** — dashboards mask HTTP errors as empty states (`BUG-17`).
- **Role-Based Post-Login Redirect** — defaults to `/` instead of role dashboard when no `callbackUrl` is set (`BUG-10`).

---

## 5. Final Live Browser Verification Results (Backend `:5000` ON)

- **Chrome DevTools (`127.0.0.1:9222`):** ✅ Connected cleanly (clean isolated context; user's default Chrome session untouched).
- **Frontend (`http://localhost:3000`) & Backend (`http://localhost:5000`):** ✅ Both live and responding with `200`/`204`/`304`.
- **Console Errors & Warnings:** **0 errors, 0 warnings** across desktop `/`, `/shop`, `/stores`, `/deals`, AI Chat, and mobile `/` + hamburger menu.
- **Failed Network Requests:** **0 failed requests** across the entire re-audit.
- **Broken Images / Assets:** **0 broken images** (`25/25` Home, `3/3` Fresh Fruits, `0` Stores, `3/3` Green Valley Mart, `8/8` Deals).
- **Horizontal Overflow:** `false` on Desktop `1440x900` (`1425/1425`) and Mobile `390x844` (`/` & `/shop`: `390/390`).

### Live Feature Check Results
- **Home (`/`):** **PASS** — `/categories`, `/products?featured=true&limit=8`, and `/special-offers` all render real data. Hero quick category chips work (`Fresh Fruits` → `3/3`, `Organic Veggies` → `2/2`).
- **Shop (`/shop`):** **PASS** — Pagination (`8 of 12` → `4 of 12`), search (`"rice"` → `1 of 1`), empty state + Reset Filters (`"zzznoexist999"` → `0 of 0` → `8 of 12`), View Details logged-out redirect (`/login?callbackUrl=%2Fproducts%2F...`), and Add-to-Cart logged-out toast + redirect (`/login?callbackUrl=%2Fshop`) all work.
- **Stores (`/stores` & `/stores/[name]`) & Deals (`/deals`):** **PASS** — 7 stores listed with product counts; store search & category filter work; 8 discounted deals render cleanly.
- **Live Gemini AI Chat (`POST http://localhost:5000/ai/chat`):** **PASS** — `OPTIONS 204`, `POST 200` in `~1.6s`. Returned accurate discount summary + **6 clickable product cards** linking to `/products/<id>`.
- **NEW-06 (`SheetClose` Base UI error):** **FIXED** — 0 console errors when opening mobile hamburger menu.
- **NEW-08 (Mobile `Ask AI` overlap):** **FIXED** — compact circular button in bottom-right with zero overlap.
- **NEW-09 (A11y & Copy):** **PARTIAL** — Mobile Basket `aria-label="Open Basket"` **PASS**; Login/Register headings (`"Welcome back to FRESH."` / `"Start shopping FRESH."`) **PASS**; mobile drawer heading still reads `"Green Basket"` (space) instead of `"GreenBasket"`.

### Only 3 Live UI Bugs Still Open
1. **BUG-13 (Medium):** Hero floating card `"Fresh Strawberries"` `+ Add` button is still fake local state (`"Add"` → `"Added"` with no toast/API/redirect/Basket update).
2. **NEW-07 (High):** Dark Mode Hero search pill placeholder is still nearly invisible (`placeholderColor: lab(21.236 -21.0679 2.23019 / 0.45)` on `inputBg: rgb(7, 26, 21)` / `formBg: rgb(13, 38, 31)`). Tailwind's `placeholder:text-[#003B2F]/45` likely overrides `html.dark input::placeholder` — needs higher specificity or `dark:placeholder:text-white/55`.
3. **NEW-09 (Low):** Mobile drawer heading still renders `"Green Basket"` with an extra space.

---

## 6. Top Remaining Fixes (Priority Order)

1. **Whitelist fields in `POST/PATCH /products` (`NEW-03`) & lock down `isBlocked` + `role` updates (`BUG-01`, `BUG-06`, `NEW-05`)**: Explicitly pick allowed fields on product create/edit (never overwrite `managerEmail`/`soldCount`), enforce `isBlocked` across `/cart`, `/orders`, `/favorites`, `/reviews`, `proxy.ts`, and login, and prevent self-role-change via `/api/auth/update-user`.
2. **Harden checkout & Stripe persistence (`BUG-02`, `BUG-08`, `BUG-14`, `NEW-02`, `NEW-04`)**: Reuse a shared MongoDB singleton in `checkout_sessions/route.ts`, snapshot purchased items for `saveStripePaidOrder` (and save `couponCode`/`couponDiscount`), catch `E11000` duplicate-key races, verify ownership & `res.ok` on `/success`, and derive `POST /cart` prices from MongoDB.
3. **Complete `/api/upload` & `/ai/chat` hardening (`BUG-05`, `BUG-11`, `NEW-01`)**: Add auth/rate limiting to `/api/upload` and align `"greenbasket/users"` with `ALLOWED_FOLDERS`; add rate limiting, message length cap, regex escaping, and 429 handling to `/ai/chat` (and confirm `gemini-3.5-flash-lite` works live).
4. **Fix remaining UX & requirement gaps (`BUG-09`, `BUG-10`, `BUG-13`, `BUG-16`, `BUG-17`, `BUG-18`)**: Implement or properly configure Forgot Password, add role-based post-login redirect fallback, wire/remove Hero fake `+ Add` buttons, enforce order status enum/transitions, surface real API error states instead of empty states, and sync checkout `customerName` when session loads.
5. **Run live Chrome DevTools QA after clicking "Allow" on the remote debugging dialog** to close out console/network, Gemini AI, dark mode, responsive (`1440x900` / `390x844`), and authenticated end-to-end checks.
