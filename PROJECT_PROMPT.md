# MediShop Local — Master Development Prompt

Use this prompt with Cursor Agent to continue building the platform.

---

Build a web-based medicine marketplace platform (Zomato-style for local pharmacies) with three roles: Customer, Seller (Shopkeeper), and Admin.

## Tech Stack (Website First)

- Next.js 14+ (App Router) with TypeScript
- Tailwind CSS + shadcn/ui for UI
- PostgreSQL + Prisma ORM
- NextAuth.js for authentication (mobile OTP simulation for MVP, real SMS later)
- Razorpay for online payments
- Google Maps API for location/distance (placeholder for MVP)
- Responsive design — mobile-first (PWA-ready later)

## Project Name

medishop-local

## Three User Roles

### 1. SELLER (Shopkeeper)

**Registration Flow:**

1. Register with mobile number + OTP verification
2. Fill registration form:
   - Owner name, Shop name, Full address, City/Area
   - GPS location (lat/long via map picker)
   - Drug License number (required)
   - GST number (optional)
   - Shop photo upload
   - Email (optional)
3. Status: PENDING_VERIFICATION (shop hidden from customers)

**After Admin Approval:**

4. Seller prompted to add Bank Details:
   - Account holder name, Bank name, Account number, IFSC
   - UPI ID (optional)
   - Cancelled cheque/passbook photo
5. Status: ACTIVE — can now add medicines and receive orders

**Seller Dashboard:**

- Add medicines: name, brand, salt/active ingredient, MRP, selling rate, stock qty, expiry date, prescription required (Y/N), photo
- Real-time stock management: update stock, mark Out of Stock, low stock alerts (<5 units)
- View/manage orders: accept, reject, pack, mark ready
- Suggest substitute medicine (same salt) when item unavailable — customer must approve before dispatch
- Order history and earnings view

### 2. CUSTOMER

**Registration:** Mobile number + OTP → instant active account (no extra docs)

**Shopping Flow:**

1. See nearby verified shops (sorted by distance)
2. Select a shop OR search medicine across all nearby shops
3. Nearby Price Comparison: searching "Paracetamol 650" shows rates from all nearby shops with lowest price highlighted
4. Add to cart, choose fulfillment:
   - HOME DELIVERY (30-60 min)
   - SHOP PICKUP — "Shop pe jaake le lo" (15-30 min, no waiting for delivery)
5. Payment options:
   - Cash on Delivery (home delivery only)
   - Online Pay via Razorpay (UPI/Card/Netbanking)
   - Pay at Shop (cash/UPI — for pickup orders)
6. Delivery charges: FREE if order >= ₹100, else ₹30 delivery fee
   - Pickup orders: always FREE delivery
   - Show upsell: "Add ₹X more for FREE delivery"
7. Track order status

**Smart Features:**

- If medicine unavailable at selected shop → auto search nearby verified shops → popup:
  "Medicine not available at [Shop A]. Available at [Shop B] 800m away for ₹125. Shift order?"
  Customer must approve before order shifts.
- If seller suggests substitute (same salt/generic) → customer notification → must Accept/Reject before dispatch
- Example: Crocin 650 unavailable → seller suggests Dolo 650 (Paracetamol 650mg)

### 3. ADMIN (Platform Owner)

**Admin Panel:**

- Verify/reject seller registrations (view docs, drug license)
- Verify bank details
- Suspend/activate shops
- Set commission percentage (default 8%)
- View all orders across platform
- Settlement dashboard: commission earned, seller payouts pending/completed
- Customer support tickets: late delivery, wrong medicine, expired, refund requests
- Refund management
- Analytics: GMV, order count, top medicines, active shops

## Payment & Money Flow

- Platform commission: 8% on every successful order (configurable by admin)
- Online payment (Razorpay): customer pays → commission to platform → rest to seller wallet
- COD: commission deducted at settlement
- Pay at Shop: seller confirms payment received → commission calculated at settlement
- Seller wallet: pending earnings → scheduled bank payout
- Customer wallet: for refunds
- Settlement dashboard for admin and sellers

## Order Status Flows

Home Delivery: Placed → Accepted → Packed → Out for Delivery → Delivered
Shop Pickup: Placed → Accepted → Packed → Ready for Pickup → Picked Up
Both: can be Cancelled or Refunded

## Database Models (Prisma)

- User, Seller, SellerBankDetails, Medicine, SellerMedicine
- Order, OrderItem, SubstituteRequest
- Wallet, WalletTransaction, Settlement
- SupportTicket, CommissionSettings, OtpSession

## Pages (MVP Phase 1)

### Public
- Landing page, Login/Register

### Customer
- /customer/home, /customer/search, /customer/shop/[id]
- /customer/cart, /customer/orders, /customer/support

### Seller
- /seller/register, /seller/dashboard, /seller/medicines
- /seller/orders, /seller/earnings, /seller/bank-details

### Admin
- /admin/dashboard, /admin/sellers, /admin/orders
- /admin/settlements, /admin/support, /admin/settings

## Phase 2 (Later)

- Razorpay integration
- Nearby price comparison enhancements
- Substitute medicine flow
- Nearby shop shift popup
- Wallet + settlement
- Real OTP (MSG91/Firebase)
- Google Maps distance
- Support tickets DB
- PWA / mobile app

## UI/Design

- Clean, medical/trust theme: green + white primary colors
- Mobile-first responsive
- Hindi + English labels where helpful
- Simple for shopkeepers (large buttons, minimal steps)

## Current Implementation Status

Phase 1 MVP scaffold is complete. Continue from Phase 2 features or polish existing flows.
