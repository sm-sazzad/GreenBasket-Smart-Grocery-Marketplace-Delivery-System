<div align="center">

# 🥬 GreenBasket

### Smart Grocery Marketplace & Delivery System

**Farm-fresh vegetables, fruits, and daily essentials from trusted local stores — powered by role-based dashboards, JWT security, Stripe payments, and a Gemini AI Shopping Assistant.**

<br />

[![Next.js](https://img.shields.io/badge/Next.js-16.5-003B2F?style=for-the-badge&logo=nextdotjs&logoColor=A6E22E)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3-003B2F?style=for-the-badge&logo=react&logoColor=A6E22E)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-003B2F?style=for-the-badge&logo=typescript&logoColor=A6E22E)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-003B2F?style=for-the-badge&logo=tailwindcss&logoColor=A6E22E)](https://tailwindcss.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-003B2F?style=for-the-badge&logo=mongodb&logoColor=A6E22E)](https://www.mongodb.com/)
[![Stripe](https://img.shields.io/badge/Stripe-Payments-003B2F?style=for-the-badge&logo=stripe&logoColor=A6E22E)](https://stripe.com/)
[![Gemini AI](https://img.shields.io/badge/Gemini_AI-Assistant-003B2F?style=for-the-badge&logo=googlegemini&logoColor=A6E22E)](https://ai.google.dev/)

<br />

[🌐 Live Demo](https://greenbasket-alpha.vercel.app/) &nbsp;•&nbsp; [⚡ API Server](https://greenbasket-server-alpha.vercel.app/) &nbsp;•&nbsp; [📦 Server Repo](https://github.com/sm-sazzad/GreenBasket-Server) &nbsp;•&nbsp; [✨ Features](#-key-features) &nbsp;•&nbsp; [⚙️ Setup](#️-local-setup)

</div>

---

## 🎯 Project Purpose

Managing grocery shopping manually is slow for customers and chaotic for store owners. **GreenBasket** brings everything into one modern, responsive platform:

- **Customers** browse multi-store groceries, add items to cart, pay securely via **Stripe** or **Cash on Delivery**, track orders, and chat with **GreenBasket AI**.
- **Store Managers** manage their assigned store's products, inventory, pricing, discounts, and incoming customer orders.
- **Admins** monitor platform-wide live analytics via **MongoDB Aggregation**, manage store managers, and audit payment transactions.

---

## ✨ Key Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🛒 Storefront & Discovery</h3>
      <ul>
        <li>Animated <b>3-slide Hero Carousel</b> with Framer Motion</li>
        <li>Dynamic <b>Categories</b>, <b>Featured Products</b> & <b>Special Offers</b></li>
        <li><b>Shop Page</b> with live search, category filter & pagination</li>
        <li>Dedicated <b>Multi-Store</b> storefronts (<code>/stores/[name]</code>)</li>
        <li>Protected <b>Product Details</b> with login redirect callback</li>
        <li>Global <code>loading.tsx</code>, custom <b>404</b> & <b>Error</b> pages</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🔐 Auth & JWT Security</h3>
      <ul>
        <li><b>BetterAuth</b> Email/Password & <b>Google OAuth</b></li>
        <li>Strong password validation & <b>Cloudinary</b> avatar upload</li>
        <li><b>JWT Plugin</b> with <code>tokenAccessServer</code> & <code>tokenAccessClient</code></li>
        <li>All private API calls send <code>Authorization: Bearer</code> token</li>
        <li>Route protection via Next.js <code>proxy.ts</code></li>
        <li>Custom <b>Logout confirmation modal</b> across Navbar & Dashboard</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🤖 AI Grocery Assistant</h3>
      <ul>
        <li>Floating <b>Ask AI</b> chatbot powered by <b>Google Gemini</b></li>
        <li>Understands <b>Bengali, Banglish & English</b> naturally</li>
        <li>Uses <b>Function Calling</b> to query live MongoDB products</li>
        <li>Recommends discounts, alternatives, meal ideas & weekly lists</li>
        <li>Renders clickable <b>product cards</b> (image, price, link)</li>
        <li>Auto-scrolls to the latest message with quick prompts</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>💳 Payments & UX</h3>
      <ul>
        <li>Dynamic <b>Stripe Hosted Checkout</b> & <b>Cash on Delivery</b></li>
        <li>Server-side payment verification & <b>Webhook</b> support</li>
        <li>Dedicated <code>/success</code>, <code>/cancel</code> & <code>/order-confirmed</code> pages</li>
        <li>Automatic stock decrement & <code>soldCount</code> updates</li>
        <li>Skeleton loaders, empty states & themed <b>Sonner</b> toasts</li>
        <li>Fully responsive across mobile, tablet & desktop</li>
      </ul>
    </td>
  </tr>
</table>

---

## 📊 Role-Based Dashboards

| Role | Route | Capabilities |
| :--- | :--- | :--- |
| **Customer** | `/dashboard/customer` | Live KPIs, Order Status Donut Chart, Recent Orders, Cart, Checkout, My Orders (cancel & details modals), Profile |
| **Store Manager** | `/dashboard/manager` | 8 Live KPIs (products + orders + sales), Category & Stock Charts, My Store (Edit/Delete), Add Product (Cloudinary + auto discount%), Manage Orders |
| **Admin** | `/dashboard/admin` | 8 MongoDB Aggregation KPIs, Revenue Composed Chart, Paid vs Unpaid Donut Chart, Manage Managers (Activate/Deactivate), Transactions Filter |

---

## 📦 Tech Stack & NPM Packages

| Category | Packages |
| :--- | :--- |
| **Framework** | `next`, `react`, `react-dom`, `typescript` |
| **Styling & UI** | `tailwindcss`, `@base-ui/react`, `shadcn`, `lucide-react`, `class-variance-authority`, `tw-animate-css` |
| **Animation & Feedback** | `framer-motion`, `sonner` |
| **Charts** | `recharts` |
| **Authentication & DB** | `better-auth`, `mongodb` |
| **Payments & Media** | `stripe`, `@stripe/stripe-js`, `cloudinary` |

---

## ⚙️ Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/sm-sazzad/GreenBasket-Smart-Grocery-Marketplace-Delivery-System.git
cd GreenBasket-Smart-Grocery-Marketplace-Delivery-System

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

<details>
<summary><b>🔑 Required Environment Variables (<code>.env</code>)</b></summary>

```env
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
MONGODB_URI=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
CLOUDINARY_URL=
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
```

</details>

---

<div align="center">
  Built with 💚 for <b>GreenBasket</b>
</div>
