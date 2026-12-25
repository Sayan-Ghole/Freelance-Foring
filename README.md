
# FORING — MERN E-commerce (COD only)

A handmade clay jewellery and lifestyle store starter built with React, Vite, Express and MongoDB. It follows the supplied Foring roadmap and intentionally supports **Cash on Delivery only**. There is no payment gateway or online payment flow.

## Included
- Responsive storefront, category browsing, search, product details and featured products
- Persistent cart, quantity updates and delivery checkout
- Register/login with bcrypt + JWT HttpOnly cookie
- Server-side order price/stock validation; order item snapshots
- Customer order history
- Admin dashboard counts, product listing/deletion, order listing and status updates
- Dynamic MongoDB categories and product CRUD API
- Helmet, CORS, rate limiting and server-enforced admin access

## Requirements
- Node.js 20+
- MongoDB local or MongoDB Atlas

## Run locally

### 1. Backend
```bash
cd server
copy .env.example .env
```
Edit `.env` and set `MONGO_URI`, a unique long `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`. Do not commit `.env`.

```bash
npm install
npm run seed
npm run dev
```
Backend: `http://localhost:5000` (health: `/api/health`). Seed creates an admin and starter categories/products. Seed product images are intentionally blank; upload/use genuine product photography before launch.

### 2. Frontend (new terminal)
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173`.

If backend is hosted elsewhere, create `client/.env`:
```env
VITE_API_URL=https://your-api-domain.com/api
```

## Admin
Log in through `/login` using `ADMIN_EMAIL` and `ADMIN_PASSWORD` from the backend `.env`. The account is created by `npm run seed`. Public registration cannot create admin users.

## COD order flow
At checkout the customer enters delivery details and selects the only available payment method: COD. The server re-reads product prices and stock, calculates shipping (₹60; free at ₹999), saves the order with `paymentMethod: COD` and `paymentStatus: Pending`, and decrements stock. Admin updates order status through the dashboard. Cash collection and marking an order paid must be handled by the store owner after delivery; this starter does not process money online.

## Important before production
This is a functional MVP foundation, not a finished audited commerce deployment. Add real product images and business contact/policy details; configure HTTPS, secure cookie/CORS domains, backups, monitoring, transactional stock updates (MongoDB transactions), email/WhatsApp notifications, image upload service, password reset, input schema validation, pagination for admin lists, and tested deployment settings. Custom-order form is currently a visual/request placeholder and does not persist submissions. Do not use the sample admin password in production.

