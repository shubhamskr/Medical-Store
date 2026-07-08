# MediShop Local

Local medicine marketplace — Zomato-style platform for nearby pharmacies.

Customers can compare medicine prices, order online, pay via COD/Razorpay, or pick up from shop. Shopkeepers register, get verified by admin, add medicines, and manage orders.

## Tech Stack

- **Next.js 16** (App Router) + TypeScript
- **Tailwind CSS 4**
- **PostgreSQL** + **Prisma ORM**
- **JWT session** auth with mock OTP (`123456` in dev)

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Start PostgreSQL

**Option A — Docker (recommended)**

```bash
docker compose up -d
```

**Option B — Free cloud DB**

Create a free PostgreSQL database on [Neon](https://neon.tech) or [Supabase](https://supabase.com) and update `DATABASE_URL` in `.env`.

### 3. Setup database

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

### 4. Run dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Test Logins (after seed)

| Role | Mobile | OTP |
|------|--------|-----|
| Admin | `9999999999` | `123456` |
| Seller | `8888888888` | `123456` |
| Customer | `7777777777` | `123456` |

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Landing page
│   ├── login/                # Auth
│   ├── customer/             # Customer dashboard
│   ├── seller/               # Seller dashboard
│   ├── admin/                # Admin panel
│   └── api/                  # API routes
├── components/
└── lib/
prisma/
├── schema.prisma
└── seed.ts
```

## MVP Features (Phase 1)

- [x] Mobile OTP login (mock)
- [x] Seller registration + admin verification
- [x] Bank details after approval
- [x] Medicine CRUD + stock
- [x] Customer shop browse + search + price comparison
- [x] Cart with delivery/pickup + payment selection
- [x] Order placement
- [x] Delivery free on orders ≥ ₹100
- [x] Shop pickup option

## Phase 2 (Planned)

- Razorpay integration
- Substitute medicine flow
- Nearby shop shift popup
- Wallet + settlement dashboard
- Real OTP (MSG91/Firebase)
- Google Maps distance
- Support ticket DB integration

## Business Rules

| Rule | Value |
|------|-------|
| Free delivery | Orders ≥ ₹100 |
| Delivery charge | ₹30 (below ₹100) |
| Pickup delivery | Always FREE |
| Platform commission | 8% (default) |
| Mock OTP (dev) | `123456` |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:migrate` | Run migrations |
| `npm run db:seed` | Seed test data |
| `npm run db:studio` | Open Prisma Studio |

## Master Prompt

See `PROJECT_PROMPT.md` for the full product specification and AI development prompt.

## License

Private — All rights reserved.
