# ATELIER — Full-Stack E-Commerce Application

A production-quality, full-stack e-commerce web application built with **Next.js App Router**, **TypeScript**, **MongoDB + Mongoose**, **Auth.js (NextAuth v5)**, **Zustand**, **React Hook Form + Zod**, and **Tailwind CSS**.

---

## Features

### Storefront
- **Editorial Home Page (ISR)**: Hero section, featured categories, featured products, promotional banners, new arrivals, best-selling products, recommendations, newsletter signup, and responsive footer.
- **Product Catalog (`/products`)**: Server-side pagination, full-text/regex search, sorting (`newest`, `price_asc`, `price_desc`, `rating`, `bestselling`), and combined filters (`category`, `subCategory`, `brand`, `minPrice`, `maxPrice`) with Suspense loading skeletons.
- **Product Details (`/products/[id]`)**: Multi-image gallery, variant selection, stock-aware quantity selector, out-of-stock protection, wishlist toggle, verified customer reviews, and related products (SSG + ISR with `generateStaticParams`).
- **Dynamic Categories (`/categories`, `/categories/[...slug]`)**: Nested category and subcategory pages with real product counts and breadcrumb navigation.
- **Static Pages**: `/about`, `/contact`, and `/terms`.

### Authentication & RBAC
- Credentials login & registration (`bcryptjs` password hashing) and Google OAuth via Auth.js v5 (`next-auth`).
- Role-based access control (`USER` and `ADMIN`) stored in JWT/session and verified server-side in middleware, Server Components, Server Actions, and Route Handlers.
- Self-registration strictly assigns `USER` role.

### Cart & Wishlist (Zustand + MongoDB Sync)
- **Zustand Stores**: `cart.store.ts` and `wishlist.store.ts` with `persist` middleware (`localStorage`) and hydration guards (`hasHydrated`).
- **Guest & Logged-In Cart Synchronization**:
  - Guest carts persist in `localStorage`.
  - Immediately upon login, `CartSyncProvider` sends the guest cart to `POST /api/cart/merge`, combining identical `(productId, variant)` items, capping quantities to live stock, removing inactive/unavailable items, persisting to MongoDB, and updating Zustand via `setItems`.
  - Every cart mutation while authenticated updates MongoDB via `PUT /api/cart`.
  - Logging out clears local Zustand cart state while keeping the database cart intact for future logins.

### Checkout, Orders & Returns
- **Protected `/checkout`**: React Hook Form + Zod shipping address validation, Cash on Delivery (COD) only.
- **Server-Side Order Placement**: Recomputes prices and shipping fees strictly on the server, verifies active product status and stock, atomically decrements inventory (using Mongoose transactions when replica set is available, with atomic conditional fallback + compensation), creates `PENDING` order, records initial `statusHistory`, clears DB and Zustand carts, and redirects to `/orders/[id]/success`.
- **Customer Order Management (`/orders`, `/orders/[id]`)**: Order list, itemized view, status timeline, eligible order cancellation (`PENDING` / `CONFIRMED`), and 7-day return requests (`DELIVERED` -> `RETURN_REQUESTED`).

### Verified Product Reviews
- Customers can submit 1–5 star ratings and written comments only if they have a `DELIVERED` order containing that product.
- Enforces one review per user per product via compound unique index `{ product: 1, user: 1 }`.
- Supports editing and deleting own reviews, recalculates `Product.rating` and `Product.numReviews`, and revalidates product pages.

### Admin Console (`/admin`)
- **Dashboard**: Order counts by status, low-stock alerts, recent orders, and MongoDB-aggregated **Revenue Ledger** stats (`Today`, `Yesterday`, `This Week` starting Monday, `Last Week`, `This Month`, `All-Time Net`).
- **Product Management (`/admin/products`)**: Search, category filter, pagination, create/edit forms (RHF + Zod), image & variant management, stock & active flags, and automatic soft-delete (`isActive: false`) for products referenced by existing orders.
- **Order Management (`/admin/orders`)**: Defaults to `PENDING` orders, status filter tabs, search by order number or customer email, allowed transition buttons, confirmation dialogs, and required reasons for cancellations/rejections.
- **Users & Reviews (`/admin/users`, `/admin/reviews`)**: User directory and review moderation.

---

## Technology Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide React
- **Backend**: Next.js Server Actions & Route Handlers (Node.js runtime)
- **Database**: MongoDB + Mongoose
- **Authentication**: Auth.js (`next-auth@5.0.0-beta.32`), Credentials + Google OAuth, `bcryptjs`
- **State**: Zustand + `persist` middleware
- **Validation**: React Hook Form, Zod, `@hookform/resolvers`

---

## Folder Structure

```text
├── auth.config.ts              # Edge-safe Auth.js config for middleware
├── auth.ts                     # Full Node.js Auth.js config (Credentials + Google + Mongoose)
├── product.json                # Catalog seed dataset (18 products across 4 categories)
├── scripts/
│   └── seed.ts                 # Idempotent MongoDB seeder (products + admin + demo user)
└── src/
    ├── actions/                # Server Actions (auth, orders, reviews, admin products)
    ├── app/
    │   ├── (store)/            # Public storefront (home, products, categories, cart, wishlist, static)
    │   ├── (auth)/             # Login & registration pages
    │   ├── (account)/          # Protected user pages (profile, checkout, orders, order success)
    │   ├── admin/              # Protected ADMIN console (dashboard, products, orders, users, reviews)
    │   └── api/                # REST Route Handlers (/api/products, /api/cart, /api/orders, /api/admin/stats)
    ├── components/
    │   ├── ui/                 # Design system primitives (Button, Input, Card, Badge, Dialog, etc.)
    │   ├── store/              # Navbar, Footer, ProductCard, Filters, Reviews, ProductDetail
    │   ├── cart/               # CartSyncProvider & ClearCartOnMount
    │   ├── orders/             # CheckoutForm, OrderTimeline, CustomerOrderActions, StatusBadge
    │   └── admin/              # AdminSidebar, ProductForm, AdminOrderActions, Delete modals
    ├── hooks/                  # useCartActions (Zustand + DB sync)
    ├── lib/
    │   ├── services/           # Reusable service layer (product, cart, order, review, stats)
    │   ├── validations/        # Shared Zod schemas
    │   ├── stores/             # Zustand stores (cart, wishlist, toast)
    │   ├── mongodb.ts          # Cached Mongoose connection
    │   ├── auth-helpers.ts     # Server/API auth & ADMIN guards
    │   ├── order-status.ts     # Order workflow & transition validation rules
    │   └── date-ranges.ts      # Monday-start week & revenue range helpers
    ├── models/                 # Mongoose schemas (User, Product, Cart, Order, Review, RevenueEntry)
    └── types/                  # Shared DTO & NextAuth type definitions
```

---

## Installation & Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and supply your values:
```bash
cp .env.example .env.local
```

Required variables in `.env.local`:
```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/atelier?retryWrites=true&w=majority
AUTH_SECRET=<generate-with-openssl-rand-base64-32>
AUTH_GOOGLE_ID=<your-google-oauth-client-id>
AUTH_GOOGLE_SECRET=<your-google-oauth-client-secret>
```
> Note: Generate `AUTH_SECRET` using `openssl rand -base64 32`. Never commit `.env.local` or expose secrets with `NEXT_PUBLIC_`.

### 3. Seed MongoDB
Run the seed script to import `product.json` and create the default Admin and demo Customer accounts:
```bash
npm run seed
```

#### Default Seeded Accounts
- **Admin**: `admin@atelier.store` / `Admin@12345`
- **Customer**: `customer@atelier.store` / `Customer@12345`

*(Override via `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_USER_EMAIL`, `SEED_USER_PASSWORD` if desired.)*

### 4. Run Locally
```bash
npm run dev
```

### 5. Build for Production
```bash
npm run build
npm start
```

---

## Order Status Transition Table

| Current Status | Allowed Next Status | Allowed Role | Reason Required | Stock Restored | Ledger Entry |
|---|---|---|---|---|---|
| `PENDING` | `CONFIRMED` | `ADMIN` | No | No | — |
| `PENDING` | `REJECTED` | `ADMIN` | Yes | Yes | — |
| `PENDING` | `CANCELLED` | `USER`, `ADMIN` | Yes | Yes | — |
| `CONFIRMED` | `SHIPPED` | `ADMIN` | No | No | — |
| `CONFIRMED` | `REJECTED` | `ADMIN` | Yes | Yes | — |
| `CONFIRMED` | `CANCELLED` | `USER`, `ADMIN` | Yes | Yes | — |
| `SHIPPED` | `DELIVERED` | `ADMIN` | No | No | `SALE` (+total) |
| `DELIVERED` | `RETURN_REQUESTED` | `USER` (<= 7 days) | Yes | No | — |
| `RETURN_REQUESTED` | `RETURNED` | `ADMIN` | No | Yes | `REFUND` (-total) |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | `ADMIN` | Yes | No | — |

All transitions are enforced on the server via `validateTransition()` in `src/lib/order-status.ts` and atomic conditional `Order.findOneAndUpdate({ _id, status: currentStatus }, ...)` updates to prevent race conditions.

---

## Revenue Calculation Rules

Revenue is tracked using an immutable financial ledger (`RevenueEntry` model):
- When an order transitions to **`DELIVERED`**, a `SALE` entry is upserted (`+order.total`).
- When a return request is approved (**`RETURNED`**), a `REFUND` entry is upserted (`-order.total`).
- A unique compound index `{ order: 1, type: 1 }` prevents duplicate ledger entries if a status update is retried.
- Dashboard metrics (`Today`, `Yesterday`, `This Week`, `Last Week`, `This Month`, `All-Time Net`) are computed with MongoDB `$facet` aggregation, with **Monday** configured as the start of the week (`src/lib/date-ranges.ts`).

---

## API Route Handlers

- `GET /api/products` — Paginated, filtered product search
- `POST /api/products` — Create product (`ADMIN`)
- `GET /api/products/[id]` — Fetch product details
- `PUT /api/products/[id]` — Replace product (`ADMIN`)
- `PATCH /api/products/[id]` — Partial product update (`ADMIN`)
- `DELETE /api/products/[id]` — Delete or soft-delete product (`ADMIN`, returns `204`)
- `GET /api/products/[id]/reviews` — Fetch product reviews
- `GET /api/products/[id]/review-eligibility` — Check authenticated user's review eligibility
- `GET /api/cart` — Fetch authenticated user's DB cart
- `PUT /api/cart` — Replace authenticated user's DB cart
- `POST /api/cart/merge` — Merge guest localStorage cart with DB cart on login
- `GET /api/orders` — List user orders (or all orders for `ADMIN` with `?scope=all`)
- `GET /api/orders/[id]` — Fetch single order (owner or `ADMIN` only)
- `GET /api/admin/stats` — Admin dashboard KPIs and revenue ledger (`ADMIN`)

---

## Deployment (Vercel + MongoDB Atlas)

1. Provision a MongoDB Atlas cluster and obtain your connection string (`MONGODB_URI`).
2. Push this repository to GitHub/GitLab/Bitbucket and import it into Vercel.
3. Configure `MONGODB_URI`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`, and `AUTH_GOOGLE_SECRET` in Vercel Project Environment Variables.
4. Set your Google OAuth authorized redirect URI to `https://<your-domain>/api/auth/callback/google`.
5. Run `npm run seed` against your Atlas URI once to populate products and the initial admin account.
