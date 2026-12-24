# GreenBasket — QA & Product Audit Report

**Audit Date:** 2026-12-25  
**Auditor Role:** QA Engineer & Product Auditor (Read-Only Audit — No Application Code Modified)  
**Requirements Source:** [Assignment-10_CAT_0007.md](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/Requerments/Assignment-10_CAT_0007.md)  
**Client Repo:** `E:\PH Web Course\9.NodeAndExpress\GreenBasket\greenbasket`  
**Server Repo:** `E:\PH Web Course\9.NodeAndExpress\GreenBasket\greenbasket-server`  
**Target URLs:** Frontend `http://localhost:3000` | Backend API `http://localhost:5000`

---

## 1. Executive Summary & Readiness Verdict

### Verdict: **NEEDS FIXES (Security & Logic Blockers Present; Live Browser Verification BLOCKED)**

GreenBasket has strong visual design, clean component organization, working core structure (Next.js 16 + Express 5 + MongoDB + BetterAuth + Stripe + Gemini AI), and TypeScript compiles cleanly (`tsc --noEmit` exit `0`). However, **multiple Critical and High security/authorization vulnerabilities, payment integrity flaws, and ESLint errors** make it unsafe for production/grading submission as-is.

| Check Category | Status | Summary |
| :--- | :--- | :--- |
| **Requirement Gap Audit** | ⚠️ Partial | Core features mostly present; **Forgot Password** stubbed, **Manager store isolation** & **server-side order/payment validation** missing, **Challenge 2 (advanced filters)** & **Challenge 3 (aggregation for manager/customer)** partial, **Processing** status missing in manager orders. |
| **TypeScript (`tsc --noEmit`)** | ✅ Pass | Exit code `0`, 0 errors. |
| **ESLint (`eslint .`)** | ❌ Fail | Exit code `1`: **2 errors** (`react-hooks/set-state-in-effect`), **2 warnings** (unused vars). |
| **Production Build (`next build`)** | ⏭️ Skipped | `.next/dev` is present (dev server likely active); skipped `next build` to avoid corrupting running dev output. |
| **Git & Secrets Hygiene** | ⚠️ Partial | Client has **47 commits** (≥ 20 required); `.env*` properly ignored & no real secrets tracked in client repo. Server git history could not be inspected inside sandbox (`Access denied`). Both `.env.example` files are incomplete/out of sync. |
| **Security & Auth/RBAC** | ❌ Fail | **Critical** privilege escalation on signup, price tampering on Stripe/COD, unauthenticated file upload, missing IDOR/ownership checks on products/cart/orders/favorites, unsigned webhook fallback, ineffective `isBlocked` enforcement. |
| **Live Browser Testing** | 🚫 **Blocked** | Could not connect to Chrome DevTools (`DevToolsActivePort` missing at `C:\Users\Sazzad\AppData\Local\Google\Chrome\User Data\DevToolsActivePort`). Enable remote debugging via `chrome://inspect/#remote-debugging` to complete Section 4. |

---

## 2. Requirements Coverage Matrix

| # | Requirement (from Assignment-10_CAT_0007.md) | Status | Evidence / File References | Notes / Gaps |
| :--- | :--- | :--- | :--- | :--- |
| **G1** | ≥ 20 client commits & ≥ 12 server commits | **Partial / Unverified** | Client git: **47 commits** (`git rev-list --count HEAD`). Server git: unverified (sandbox permission denied outside client workspace). | Manually verify `git -C ../greenbasket-server rev-list --count HEAD` ≥ 12. |
| **G2** | README with name, purpose, live URL, features, npm packages | **Pass** | [README.md](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/README.md), [server README.md](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/README.md) | Server README omits `/admin/users`, `/favorites`, `/reviews` endpoints. |
| **G3** | Secure frontend/backend keys via `.env` | **Partial** | [.env.example](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/.env.example), [server .env.example](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/.env.example) | No real secrets committed in client repo. Client `.env.example` is missing `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_API_URL`. Server `.env.example` lists unused `JWT_SECRET` and omits `BETTER_AUTH_URL`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`. |
| **L1** | Navbar (logged out: Home, Shop, Login, Register; logged in: Home, Shop, Dashboard, profile dropdown + logout; dynamic Cart count) | **Pass (with Extras)** | [Navbar.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/components/Navbar.tsx) | Extra links: Stores, Deals, About, ThemeToggle. Verify mobile layout live once Chrome debugging is enabled. |
| **L2** | Responsive Footer with new X logo | **Pass** | [Footer.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/components/Footer.tsx#L25-L39) | Includes X SVG logo. Privacy/Terms links both point to `/about`. |
| **H1** | Home: 3-slide Hero with heading, description, Shop Now, animations | **Pass (Minor Bug)** | [Hero.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/components/Hero.tsx) | 3 slides present. **Bug:** Floating cards' `+ Add` buttons do nothing because `onAddToCart` is not passed from [app/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/page.tsx#L15). |
| **H2** | Home: Dynamic Featured Products | **Pass** | [FeaturedProducts.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/components/FeaturedProducts.tsx) | Fetches `/products?featured=true&limit=8`. |
| **H3** | Home: Special Offers | **Pass** | [SpecialOffers.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/components/SpecialOffers.tsx) | Fetches `/special-offers`, displays top 3 with original/discounted prices. |
| **H4** | Home: Why Choose GreenBasket (4 benefits) | **Pass** | [WhyChooseUs.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/components/WhyChooseUs.tsx) | All 4 required points present. |
| **H5** | Home: ≥ 2 Additional Sections | **Pass (Copy Mismatch)** | [AdditionalSections.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/components/AdditionalSections.tsx#L50), [ShopByCategory.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/components/ShopByCategory.tsx) | Testimonial copy claims `"checkout with SSLCommerz is super smooth"`, but app uses **Stripe**. |
| **H6** | Framer Motion animations | **Pass** | Multiple components | Uses `framer-motion` throughout. |
| **S1** | Shop Page: dynamic products, category filter, card fields, View Details | **Pass** | [app/shop/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/shop/page.tsx) | Also includes search + pagination. |
| **P1** | Product Details: full info, Add to Cart, login redirect & return | **Pass (Minor Gap)** | [app/products/[id]/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/products/%5Bid%5D/page.tsx), [proxy.ts](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/proxy.ts#L21-L26) | Login redirect preserves `callbackUrl`. However, Add to Cart while logged out on `/shop` redirects to `/login` **without** `callbackUrl` ([CartProvider.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/components/CartProvider.tsx#L86-L90)). |
| **A1** | Login: Email, Password, Forgot Password, Google Login, error toast, role redirect | **Partial** | [app/login/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/login/page.tsx#L47-L68) | **Forgot Password is a stub** (`"Password reset is not enabled yet"`). Login without `callbackUrl` redirects to `/` instead of role-based dashboard. `callbackUrl` is not validated against open redirects. |
| **A2** | Register: Name, Email, Photo URL, Password (upper/lower/6+), Role Selection, Google Login, redirect to Login | **Partial / Mismatch** | [app/register/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/register/page.tsx), [lib/auth.ts](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/lib/auth.ts#L25-L33) | UI label says `"Customer"` instead of `"Normal User"`. Photo field is file upload (Cloudinary) instead of Photo URL input. **CRITICAL:** Server has no password complexity check and no `input: false` on `role`, allowing anyone to register as `"Admin"`. |
| **AD1** | Admin Overview: 8 dynamic stats | **Pass** | [admin/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/admin/page.tsx), [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L574-L619) | Aggregation used for unique stores & paid revenue. |
| **AD2** | Admin: Manage Store Managers (view, activate/deactivate) | **Partial** | [managers/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/admin/managers/page.tsx), [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L622-L648) | API blocks deactivated managers, **but** UI/proxy lets them open `/dashboard/manager` and silently shows empty states instead of an account-deactivated message. |
| **AD3** | Admin: Manage Transactions (ID, order #, customer, amount, status, filter) | **Partial** | [transactions/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/admin/transactions/page.tsx#L30) | Has ESLint error (`setLoading(true)` in effect) and silently swallows API errors. |
| **AD4** | Admin/Manager/Customer Profile (view & update) | **Pass** | [profile/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/profile/page.tsx) | Updates name & photo via `authClient.updateUser`. |
| **AD-Extra** | Extra: Admin Manage All Users (change role, block/unblock) | **Partial (Bug)** | [users/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/admin/users/page.tsx), [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L651-L692) | `isBlocked` is saved in MongoDB **but never checked** by auth/middleware! Admin can also block or demote themselves. |
| **M1** | Manager Overview: 8 dynamic stats | **Partial** | [manager/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/manager/page.tsx#L53-L98) | Computed client-side from `limit=100` products (truncates >100 items). `totalSales` includes unpaid orders & entire multi-store order totals. |
| **M2** | Manager: My Store (edit/delete, **only assigned store**) | **Fail (Security)** | [my-store/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/manager/my-store/page.tsx), [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L317-L378) | **No server-side ownership check** on `PATCH`/`DELETE /products/:id`. Edit modal doesn't recalculate `discountPercent`, validate discount < price, or edit image/storeName/isSpecialOffer. |
| **M3** | Manager: Add Products (image upload, category, storeName, fields, toast, save) | **Partial** | [add-product/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/manager/add-product/page.tsx), [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L294-L314) | Server trusts client `managerEmail` & `storeName` (free text — manager can post under another manager's email/store). Upload endpoint `/api/upload` has no auth! |
| **M4** | Manager: Manage Orders (view own store orders, update status incl. Processing) | **Partial (Security)** | [manager/orders/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/manager/orders/page.tsx#L50-L57), [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L502-L520) | Missing `"Processing"` status option. **No ownership check** on `PATCH /orders/:id/status` or `GET /orders`. Shows full order total/items across other stores on multi-store orders. Allows reverting `Delivered` to `pending`. |
| **C1** | Customer Overview: 4 stats + Recent Orders | **Pass** | [customer/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/customer/page.tsx) | Uses client-side calculation from `/orders`. |
| **C2** | My Cart: display items, +/- qty, remove, summary, Proceed to Checkout | **Pass (Security Gap)** | [cart/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/cart/page.tsx), [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L403-L469) | Backend has no ownership checks or stock cap checks on cart routes. |
| **C3** | Checkout: delivery form, payment gateway (Stripe), `/success` `/fail` `/cancel`, save tx/status/time, clear cart | **Partial (Critical Bugs)** | [checkout/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/checkout/page.tsx), [checkout_sessions/route.ts](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/api/checkout_sessions/route.ts), [success/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/success/page.tsx) | Stripe checkout **trusts client prices**, has **no auth check**, and **ignores coupon discounts**. COD trusts client `totalAmount` & `paymentStatus`. `saveStripePaidOrder` lacks unique index (race condition). `/success` exposes session PII without ownership check and silently swallows verification errors. |
| **C4** | My Orders: view all, cancel orders | **Partial (Security Gap)** | [my-orders/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/my-orders/page.tsx), [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L522-L539) | Cancel endpoint lacks ownership check, status check (can cancel `Delivered`), and stock restoration. |
| **AI1** | AI Grocery Assistant (Gemini API, backend endpoint, live catalog, loading & error handling) | **Partial** | [aiAssistant.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/aiAssistant.js), [AiAssistant.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/components/AiAssistant.tsx) | Uses `gemini-3.5-flash-lite` (verify live — non-standard/new model ID). No auth, no rate limiting, no message length limit, unsanitized `new RegExp(args.search, "i")`. Generic 500 error message on rate limits. |
| **UX1** | Loading screen, skeletons, form spinners | **Pass** | [loading.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/loading.tsx) + page skeletons | Skeleton loaders and submit spinners present across pages. |
| **UX2** | Custom 404, error page, meaningful API error messages | **Partial** | [not-found.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/not-found.tsx), [error.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/error.tsx) | 404 & Error pages look good, **but** most dashboard fetches ignore `!res.ok` and show empty states instead of API errors. |
| **UX3** | Empty states (products, cart, orders, search, transactions) | **Pass** | All list pages | Empty states implemented on shop, cart, orders, search, transactions, managers, users, wishlist, stores, deals. |
| **CH1** | Challenge 1: Auth & RBAC (BetterAuth / JWT) | **Partial (Critical Flaws)** | [lib/auth.ts](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/lib/auth.ts), [verifyToken.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/verifyToken.js) | Uses BetterAuth + JWKS JWT, but role escalation, missing IDOR checks, and unverified issuer/audience undermine RBAC. |
| **CH2** | Challenge 2: Advanced Product Search & Filtering | **Partial** | [app/shop/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/shop/page.tsx), [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L198-L268) | Only keyword search + single category filter. Missing price range, sort (price asc/desc, discount, bestseller), stock availability, and store filters. |
| **CH3** | Challenge 3: MongoDB Aggregation for Dashboard Analytics | **Partial** | [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L389-L401), [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L574-L619) | Used only for `/stores` and 2 fields of `/admin/stats`. Manager & Customer stats are calculated client-side. |
| **CH4** | Challenge 4: Pagination on Shop Page | **Pass (Edge Bug)** | [app/shop/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/shop/page.tsx#L337-L378), [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L243-L246) | Works for numeric params; `?page=abc` / `?limit=abc` yields `NaN`. |
| **OP1** | Optional: Wishlist | **Partial** | [wishlist/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/wishlist/page.tsx), [ProductReviews.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/components/ProductReviews.tsx) | Implemented, but `/favorites` lacks ownership checks & UI doesn't check `res.ok`. |
| **OP2** | Optional: Coupon & Discount System (Admin create, backend validation, expiry/limits) | **Fail (Fake/Client-only)** | [checkout/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/checkout/page.tsx#L38-L55) | Hardcoded `FRESH10` & `SAVE50` in frontend only; no Admin UI, no DB collection, no backend validation, ignored by Stripe! |
| **OP3** | Optional: Reviews & Ratings (only purchasers can review) | **Partial** | [ProductReviews.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/components/ProductReviews.tsx), [index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L735-L762) | Working UI + average rating, **but** any logged-in user (even without purchasing) can post reviews. |
| **Extra** | Extra: Dedicated Stores directory (`/stores`, `/stores/[name]`), Deals (`/deals`), About (`/about`), Dark Mode toggle, Toast sound effects | **Pass (with Polish Issues)** | `app/stores`, `app/deals`, `app/about`, `ThemeToggle.tsx`, `ToastSoundListener.tsx` | `ThemeToggle` has an ESLint error and aggressive CSS overrides in `globals.css` (verify dark mode contrast live). |

---

## 3. Bug & Vulnerability List (Sorted by Severity)

### CRITICAL

#### BUG-01: Privilege Escalation on Signup (Anyone Can Register as `Admin`)
- **Location:** [lib/auth.ts](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/lib/auth.ts#L25-L33)
- **Steps to Reproduce:** Send `POST http://localhost:3000/api/auth/sign-up/email` with JSON body `{ "name": "Attacker", "email": "a@example.com", "password": "Password1", "role": "Admin" }`.
- **Expected:** Server rejects `role: "Admin"` and only allows `"Customer"` or `"Store Manager"` (or sets `role` strictly via server-side allowlist/hook).
- **Actual:** `user.additionalFields.role` has no `input: false` and no allowlist validator, so BetterAuth accepts `"Admin"` directly and grants full admin access.
- **Suspected Root Cause:** Missing `validator` / `databaseHooks.user.create.before` restriction on `role` field in `betterAuth()` config.

#### BUG-02: Price Tampering & Missing Auth in Stripe Checkout & COD Orders
- **Location:** [app/api/checkout_sessions/route.ts](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/api/checkout_sessions/route.ts#L20-L65), [greenbasket-server/index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L483-L515)
- **Steps to Reproduce:**
  1. Unauthenticated or authenticated user sends `POST /api/checkout_sessions` with `{ items: [{ name: "Item", price: 1, quantity: 10 }] }`.
  2. Customer sends `POST http://localhost:5000/orders` with `{ paymentStatus: "Paid", totalAmount: 0, orderStatus: "Delivered", items: [...] }`.
- **Expected:** Server requires authenticated session, fetches authoritative product prices & discounts from MongoDB, computes subtotal/delivery/total server-side, forces `paymentStatus: "Unpaid"` and `orderStatus: "pending"` for COD, and rejects insufficient stock.
- **Actual:** Both endpoints blindly trust client-supplied prices, totals, `paymentStatus`, `orderStatus`, and `customerEmail`. `/api/checkout_sessions` does not even require login.
- **Suspected Root Cause:** Missing server-side DB lookup and authorization checks before creating Stripe sessions / order records.

#### BUG-03: Missing Ownership / IDOR Checks Across Backend API Endpoints
- **Location:** [greenbasket-server/index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js)
  - `GET /orders` (lines 471–488): Any authenticated user can omit `customerEmail` and dump ALL customers' orders, names, phones, addresses, emails, and transaction IDs.
  - `PATCH /orders/:id/cancel` (lines 522–539): Any customer can cancel ANY user's order (even `Delivered` or `Paid` orders).
  - `PATCH /orders/:id/status` (lines 502–520): Any Store Manager can change status of ANY store's order.
  - `POST /products` (lines 294–314), `PATCH /products/:id` (lines 317–356), `DELETE /products/:id` (lines 359–378): Any Store Manager can impersonate another manager on `POST`, or edit/delete ANY other store's products (violates mandatory store-isolation requirement).
  - `GET /cart`, `PATCH /cart/:id`, `DELETE /cart/:id`, `DELETE /cart/clear/:email` (lines 403–469): Any logged-in user can read all carts or mutate/clear another user's cart.
  - `GET /favorites`, `POST /favorites`, `DELETE /favorites/:id` (lines 695–724): Any logged-in user can read/modify/delete anyone's wishlist.
  - `POST /orders/verify-stripe` (lines 542–569): Does not verify `session.metadata.userEmail === req.user.email`.
- **Expected:** Every endpoint scopes reads and mutations to `req.user.email` (or verifies `Admin` role where appropriate) and derives identity fields from `req.user.email`, never `req.body` or `req.query`.
- **Actual:** `verifyToken` authenticates the JWT, and role middlewares check only role string, never resource ownership.
- **Suspected Root Cause:** Missing ownership filters in MongoDB queries (`{ _id, managerEmail: req.user.email }`, `{ _id, customerEmail: req.user.email }`, `{ _id, userEmail: req.user.email }`).

#### BUG-04: Stripe Webhook Signature Verification Bypassed When Secret Missing
- **Location:** [greenbasket-server/index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L92-L108)
- **Steps to Reproduce:** If `STRIPE_WEBHOOK_SECRET` is unset (or omitted in deployment), send `POST http://localhost:5000/webhook` with a crafted `{ "type": "checkout.session.completed", "data": { "object": { "payment_status": "paid", ... } } }`.
- **Expected:** Server rejects webhook requests with `500`/`400` if `STRIPE_WEBHOOK_SECRET` or `stripe-signature` is missing.
- **Actual:** Falls back to `JSON.parse(req.body.toString())`, allowing forged paid-order creation.
- **Suspected Root Cause:** Insecure `else` branch in webhook handler.

#### BUG-05: Unauthenticated Public File Upload Endpoint (Cloudinary Abuse / Stored XSS via SVG)
- **Location:** [app/api/upload/route.ts](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/api/upload/route.ts#L1-L29)
- **Steps to Reproduce:** Send an unauthenticated `POST http://localhost:3000/api/upload` with `multipart/form-data` containing a large file or an `image/svg+xml` file and arbitrary `folder`.
- **Expected:** Auth required (or rate-limited signed upload for registration avatars), strict MIME allowlist (`image/jpeg`, `image/png`, `image/webp`), file size cap (e.g., 2–5 MB), server-enforced folder allowlist.
- **Actual:** Anyone on the internet can upload arbitrary images/SVGs of unlimited size to your Cloudinary account into any folder.
- **Suspected Root Cause:** Missing session check, size limit, MIME allowlist, and folder validation.

---

### HIGH

#### BUG-06: Admin "Block User" Feature Is Completely Non-Functional
- **Location:** [greenbasket-server/index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L131-L166), [lib/auth.ts](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/lib/auth.ts), [proxy.ts](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/proxy.ts)
- **Steps to Reproduce:** Admin clicks **Block** on a user in `/dashboard/admin/users`. The user still logs in, navigates dashboards, and calls all backend APIs.
- **Expected:** Blocked users are denied login/sessions and receive `403` on protected API routes.
- **Actual:** `isBlocked` is written to MongoDB by `PATCH /admin/users/:id/block`, but never checked anywhere in `verifyToken`, `verifyAdmin`, `verifyManager`, `verifyCustomer`, `betterAuth`, or `proxy.ts`.
- **Suspected Root Cause:** Enforcement logic was never added after implementing the block toggle endpoint.

#### BUG-07: Coupon Discount Ignored by Stripe & Unvalidated on Backend
- **Location:** [app/dashboard/checkout/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/checkout/page.tsx#L38-L96)
- **Steps to Reproduce:** Apply promo code `FRESH10` (10% off) on `/dashboard/checkout`. The UI button shows `Pay ৳<discounted> with Stripe`. Click it.
- **Expected:** Stripe charges the discounted total (with server-validated coupon from MongoDB), matching the button text.
- **Actual:** `handleStripeCheckout` sends raw `cartItems` with no coupon code/discount; **Stripe charges the full undiscounted price**. Meanwhile, COD sends client-computed discounted `totalAmount` with zero backend verification.
- **Suspected Root Cause:** Hardcoded client-side coupons (`FRESH10`, `SAVE50`) never wired into Stripe or backend order creation.

#### BUG-08: Race Condition & Cart Drift in `saveStripePaidOrder`
- **Location:** [greenbasket-server/index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L24-L82)
- **Steps to Reproduce:**
  1. Simultaneous Stripe webhook delivery and `/success` redirect call `saveStripePaidOrder(session)`.
  2. Or a customer clears/edits their cart in another tab before Stripe redirects to `/success`.
- **Expected:** Exactly one order created per `session.id`, exact purchased items recorded, stock decremented once.
- **Actual:** No unique index on `orders.transactionId` allows duplicate orders and double stock decrement. Also, if cart is empty at callback time, `saveStripePaidOrder` returns `null` and the **paid order is silently lost**; if cart changed, saved items won't match payment.
- **Suspected Root Cause:** Check-then-insert without unique constraint/atomic upsert, and reading live `cart` instead of snapshotted checkout items / Stripe `line_items`.

#### BUG-09: Forgot Password Flow Is Non-Functional (Requirement Gap)
- **Location:** [app/login/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/login/page.tsx#L61-L68), [lib/auth.ts](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/lib/auth.ts)
- **Steps to Reproduce:** Enter an email on `/login` and click **Forgot Password?**.
- **Expected:** Triggers a password reset email/flow via BetterAuth.
- **Actual:** Displays toast: `"Password reset is not enabled yet for <email>."`
- **Suspected Root Cause:** `sendResetPassword` / email provider not configured in BetterAuth.

#### BUG-10: Open Redirect & Missing Role-Based Post-Login Redirect
- **Location:** [app/login/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/login/page.tsx#L24-L48)
- **Steps to Reproduce:**
  1. Visit `/login?callbackUrl=https://evil.com`, sign in -> redirects off-site!
  2. Visit `/login` directly and sign in as Admin or Store Manager -> redirects to `/` instead of `/dashboard/admin` or `/dashboard/manager`.
- **Expected:** Only allow relative same-origin paths starting with `/` (not `//`), and redirect to the user's role-based dashboard when no `callbackUrl` is provided.
- **Actual:** Unvalidated `window.location.href = callbackUrl;` with default `"/"`.
- **Suspected Root Cause:** Missing `callbackUrl` origin validation and missing role-based fallback redirect.

#### BUG-11: Unauthenticated, Unthrottled `/ai/chat` Endpoint + Unsanitized Regex
- **Location:** [greenbasket-server/index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L765-L779), [greenbasket-server/aiAssistant.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/aiAssistant.js#L4-L72)
- **Steps to Reproduce:** Send repeated/large `POST /ai/chat` requests with no auth token. Or send message triggering regex metacharacters (`(.*)+`).
- **Expected:** Rate-limited, bounded message length, escaped regex, distinct 429 handling for quota limits, verified valid Gemini model ID.
- **Actual:** Open endpoint allows unbounded Gemini API quota drain. `new RegExp(args.search, "i")` risks regex errors/ReDoS. Model is set to `"gemini-3.5-flash-lite"` (needs live verification to confirm it is not throwing 404/400).
- **Suspected Root Cause:** Missing middleware (rate limit, input length cap, regex escaping) and single catch-all 500 response.

#### BUG-12: ESLint Failure — 2 Errors Blocking Clean Lint Check
- **Location:**
  - [app/dashboard/admin/transactions/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/admin/transactions/page.tsx#L30): `react-hooks/set-state-in-effect` (`setLoading(true)` inside `useEffect`).
  - [components/ThemeToggle.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/components/ThemeToggle.tsx#L12): `react-hooks/set-state-in-effect` (`setDark(isDark)` inside `useEffect`).
- **Steps to Reproduce:** Run `npm run lint` (or `node node_modules/eslint/bin/eslint.js .`).
- **Expected:** Exit code `0`, no lint errors.
- **Actual:** Exit code `1` (2 errors, 2 warnings).
- **Suspected Root Cause:** Synchronous `setState` calls at the top level of `useEffect`, flagged by `eslint-config-next` 16.5 React Hooks rules.

---

### MEDIUM

#### BUG-13: Hero Floating Card "+ Add" Buttons Are Fake / Dead
- **Location:** [components/Hero.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/components/Hero.tsx#L161-L167), [app/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/page.tsx#L15)
- **Steps to Reproduce:** Click **+ Add** on "Fresh Strawberries", "Veggie Box", "Premium Oranges", or "Leafy Greens" on the desktop Hero section.
- **Expected:** Either adds the real product to the cart (or navigates to it / prompts login).
- **Actual:** Button temporarily changes to `"Added"` with a checkmark, but `app/page.tsx` never passes `onAddToCart` to `<Hero />`. Cart count never changes.
- **Suspected Root Cause:** Placeholder callback prop left unwired.

#### BUG-14: `/success` Leaks Stripe Session PII & Silently Swallows Save Errors
- **Location:** [app/success/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/success/page.tsx#L19-L40)
- **Steps to Reproduce:** Open `/success?session_id=<someone-elses-session-id>` or open `/success?session_id=<valid>` while signed out.
- **Expected:** Verify logged-in user owns the session before displaying email/delivery address; show clear error/warning if backend order save fails; refresh `CartProvider` count.
- **Actual:** Renders `customer_details.email` and `metadata.deliveryAddress` without checking ownership. `catch` logs only to server console and still displays "Thank You for Your Order! Your payment is verified".
- **Suspected Root Cause:** Missing session ownership check and unawaited/unchecked `res.ok` on `/orders/verify-stripe`.

#### BUG-15: Manager Edit Product Modal Leaves Stale `discountPercent` & Missing Validation
- **Location:** [app/dashboard/manager/my-store/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/manager/my-store/page.tsx#L106-L133)
- **Steps to Reproduce:** Edit a product's `price` or `discountPrice` in `/dashboard/manager/my-store` and save.
- **Expected:** `discountPercent` is recalculated (both client & server), `discountPrice < price` is validated, and manager can update `image` / `isSpecialOffer`.
- **Actual:** `discountPercent` is not sent in the `PATCH` body, so old `% OFF` badges stay wrong across `/shop`, `/deals`, and `/products/:id`.
- **Suspected Root Cause:** Edit payload omits `discountPercent` recalculation and server `PATCH /products/:id` does not compute or validate it.

#### BUG-16: Missing `"Processing"` Status & Cross-Store Data Leakage in Manager Orders
- **Location:** [app/dashboard/manager/orders/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/manager/orders/page.tsx#L50-L57), [app/dashboard/manager/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/manager/page.tsx#L80-L92)
- **Expected:** Include `"Processing"` status; show/sum only the items belonging to the logged-in manager's store; prevent invalid state transitions (e.g., `Delivered` → `pending`).
- **Actual:** `"Processing"` is missing from `ORDER_STATUSES`. Multi-store orders display other stores' items and count the entire order `totalAmount` toward this manager's `totalSales` (including unpaid orders).
- **Suspected Root Cause:** Orders are stored as single multi-store documents with no per-store item filtering or transition matrix.

#### BUG-17: API Errors Silently Masked as Empty States Across Dashboards
- **Location:** `app/dashboard/customer/page.tsx`, `app/dashboard/my-orders/page.tsx`, `app/dashboard/admin/page.tsx`, `app/dashboard/admin/managers/page.tsx`, `app/dashboard/admin/transactions/page.tsx`, `app/dashboard/admin/users/page.tsx`, `app/dashboard/manager/page.tsx`, `app/dashboard/manager/orders/page.tsx`, `app/dashboard/wishlist/page.tsx`
- **Expected:** Check `res.ok`, show toast/inline error banner with retry option when requests return 401/403/500.
- **Actual:** Most pages parse `res.json()` directly and fall back to `[]`, displaying misleading empty states (e.g., `"No orders placed yet"`, `"No transactions found"`) when an API fails or a manager is deactivated.
- **Suspected Root Cause:** Missing `if (!res.ok) throw ...` checks and error UI states.

#### BUG-18: Checkout `customerName` Stays Blank on Direct Load / Refresh
- **Location:** [app/dashboard/checkout/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/checkout/page.tsx#L28)
- **Expected:** Pre-fill `customerName` once `session.user.name` resolves.
- **Actual:** `useState(session?.user?.name || "")` runs before `useSession()` finishes loading on a direct navigation/reload, leaving the field empty.
- **Suspected Root Cause:** Initial state read before async session hydration.

#### BUG-19: Reviews Allowed Without Purchase Verification
- **Location:** [greenbasket-server/index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L735-L762)
- **Expected:** Only customers who have purchased the product can post a review (per requirement OP3).
- **Actual:** Any authenticated user (including Admin/Manager or non-buyers) can POST reviews for any `productId`.
- **Suspected Root Cause:** Missing order lookup (`orders.findOne({ customerEmail, "items.productId": productId, ... })`).

#### BUG-20: Missing Server-Side Password Strength Validation
- **Location:** [lib/auth.ts](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/lib/auth.ts#L14-L18)
- **Expected:** Enforce ≥ 6 chars + 1 uppercase + 1 lowercase on the backend as well as the frontend.
- **Actual:** Backend only sets `minPasswordLength: 6`. Direct API calls can register with `"abcdef"`.
- **Suspected Root Cause:** Validation only implemented in React UI (`app/register/page.tsx`).

#### BUG-21: Order Cancellation Does Not Restore Product Stock
- **Location:** [greenbasket-server/index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L522-L539)
- **Expected:** Cancelling a pending order increments `stock` and decrements `soldCount` for each item.
- **Actual:** Only sets `orderStatus: "cancelled"`. Stock remains permanently reduced.
- **Suspected Root Cause:** Missing compensating `$inc` update on cancel (both customer cancel and manager cancel).

#### BUG-22: Admin Can Block or Demote Their Own Account
- **Location:** [greenbasket-server/index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L658-L692), [app/dashboard/admin/users/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/admin/users/page.tsx)
- **Expected:** Prevent an Admin from blocking or removing `Admin` role from their own account.
- **Actual:** No guard prevents self-lockout.
- **Suspected Root Cause:** Missing `targetUser.email === req.user.email` check.

#### BUG-23: JWT Verification Omits Issuer/Audience Checks & CORS Allows Only Single Origin
- **Location:** [greenbasket-server/verifyToken.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/verifyToken.js#L26), [greenbasket-server/index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L16-L21)
- **Expected:** `jwtVerify` validates expected `issuer`/`audience`; CORS supports an allowlist if deploying preview URLs or `www`/apex domains.
- **Actual:** `jwtVerify(token, jwks)` accepts any token signed by JWKS without checking claims; CORS checks only exact `process.env.CLIENT_URL`.
- **Suspected Root Cause:** Minimal options passed to `jwtVerify` and `cors()`.

#### BUG-24: `GET /products` Pagination & Regex Edge Cases
- **Location:** [greenbasket-server/index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js#L211-L246)
- **Expected:** Non-numeric `?page=abc&limit=xyz` safely defaults to `page=1`, `limit=12`, capped at a max (e.g., `100`). Search strings escape regex metacharacters.
- **Actual:** `Math.max(1, Number("abc"))` produces `NaN`; unescaped regex can break or slow queries.
- **Suspected Root Cause:** Missing `Number.isFinite` / `parseInt` fallback and regex escaping helper.

---

### LOW

#### BUG-25: Testimonial Copy Mentions "SSLCommerz" Instead of "Stripe"
- **Location:** [components/AdditionalSections.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/components/AdditionalSections.tsx#L50)
- **Actual:** `"checkout with SSLCommerz is super smooth"` while the app uses Stripe.

#### BUG-26: Out-of-Sync `.env.example` Files
- **Location:** [client .env.example](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/.env.example), [server .env.example](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/.env.example)
- **Actual:** Client missing `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_API_URL`. Server lists unused `JWT_SECRET` and omits `BETTER_AUTH_URL`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`.

#### BUG-27: Minor Code Hygiene & UX Issues
- **Unused identifiers (ESLint warnings):** `router` in [app/login/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/login/page.tsx#L22); `Separator` in [components/Navbar.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/components/Navbar.tsx#L42).
- **Hardcoded DB name in client auth:** [lib/auth.ts](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/lib/auth.ts#L8) hardcodes `"greenbasket"` instead of `process.env.DB_NAME || "greenbasket"`.
- **Add to Cart login redirect loses intent:** [components/CartProvider.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/components/CartProvider.tsx#L88) redirects to `/login` without `?callbackUrl=`.
- **Stale cart state on logout:** [components/CartProvider.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/components/CartProvider.tsx#L57-L77) doesn't reset `cartItems` array on logout (only hides via `visibleItems`).
- **Admin revenue chart date grouping:** [app/dashboard/admin/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/admin/page.tsx#L94-L111) groups by `"D MMM"` without year and uses `.reverse()` instead of chronological sort.
- **Role label mismatch:** Register page uses `"Customer"` while requirement text specifies `"Normal User"`. Photo field is file upload rather than Photo URL input.
- **No `proxy.ts` check for Wishlist/Cart role restriction:** `/dashboard/wishlist` is accessible to Admin/Manager; deactivated Store Managers can still open `/dashboard/manager` UI.
- **Missing global Express error handler:** Unhandled errors in [greenbasket-server/index.js](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket-server/index.js) return default Express HTML instead of JSON.
- **Manager/Store pages truncate at 100 products:** `limit=100` in [manager/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/manager/page.tsx#L63), [my-store/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/dashboard/manager/my-store/page.tsx#L63), and [stores/[name]/page.tsx](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/app/stores/%5Bname%5D/page.tsx#L49).
- **Dashboard has no ThemeToggle:** Dark mode can only be toggled from public `Navbar`, not inside `DashboardShell`.

---

## 4. Live Browser Verification Status

**Status: BLOCKED** — The browser automation tool could not connect to Chrome.

**Exact Error:**
```text
Could not connect to Chrome. Check if Chrome is running and remote debugging is enabled by going to chrome://inspect/#remote-debugging.
Cause: Could not find DevToolsActivePort for chrome at C:\Users\Sazzad\AppData\Local\Google\Chrome\User Data\DevToolsActivePort
Cause: ENOENT: no such file or directory, open 'C:\Users\Sazzad\AppData\Local\Google\Chrome\User Data\DevToolsActivePort'
```

### How to Unblock Live Browser Verification
1. Open Google Chrome and navigate to `chrome://inspect/#remote-debugging`.
2. Enable remote debugging and confirm `C:\Users\Sazzad\AppData\Local\Google\Chrome\User Data\DevToolsActivePort` exists.
3. Let me know and I will re-run the browser tester in the same session to verify:
   - Console errors, uncaught page errors, failed 4xx/5xx network calls, and broken images
   - Live Gemini AI chat response (`gemini-3.5-flash-lite` model check)
   - Quick category chips on Hero vs actual MongoDB category names
   - Dark mode visual contrast across `globals.css` overrides (especially inputs, search pill, badges)
   - Desktop (`1440x900`) and mobile (`390x844`) overflow, clipping, alignment, mobile menu sheet, and AI button overlap
   - End-to-end `/shop`, `/stores`, `/deals`, `/about`, `/login`, `/register`, `/fail`, `/cancel`, and `/nonexistent-qa-test-page` checks.

---

## 5. Top 5 Fixes to Do First

1. **Lock down signup role escalation (`BUG-01`)**: Add server-side validation/hook in [lib/auth.ts](file:///E:/PH%20Web%20Course/9.NodeAndExpress/GreenBasket/greenbasket/lib/auth.ts) to forbid `"Admin"` (allow only `"Customer"` / `"Store Manager"`), enforce uppercase/lowercase/6+ password complexity on the backend, and block `isBlocked` users (`BUG-06`).
2. **Enforce server-side pricing, auth, and webhook signature verification (`BUG-02`, `BUG-04`, `BUG-07`, `BUG-08`)**: Authenticate `/api/checkout_sessions`, look up authoritative prices & coupons from MongoDB for both Stripe and COD, force `Unpaid`/`pending` on COD, add a unique index on `orders.transactionId`, snapshot cart items in metadata/DB, and fail closed if `STRIPE_WEBHOOK_SECRET` is missing.
3. **Add resource ownership checks across every Express endpoint (`BUG-03`)**: Scope `GET/PATCH/DELETE` for `/products`, `/cart`, `/orders`, `/favorites`, and `/orders/verify-stripe` to `req.user.email` (or `Admin`), enforce store isolation for managers, prevent canceling `Delivered` orders, and restore stock on cancellation (`BUG-21`).
4. **Secure `/api/upload` and `/ai/chat` (`BUG-05`, `BUG-11`)**: Restrict `/api/upload` with MIME allowlist (no SVG), size cap, folder allowlist, and auth/rate limiting; add rate limiting, message length cap, regex escaping, and proper 429 error handling to `/ai/chat` (and verify `gemini-3.5-flash-lite` works live).
5. **Fix broken UX flows & lint errors (`BUG-09`, `BUG-10`, `BUG-12`, `BUG-13`)**: Wire or remove Hero fake `+ Add` buttons, validate `callbackUrl` against open redirects + add role-based post-login redirect, implement (or clearly handle) Forgot Password, and resolve the 2 ESLint `react-hooks/set-state-in-effect` errors so `npm run lint` passes.
