<div align="center">

# 💍 WedPlan — Client

**A role-based wedding planning platform where couples discover trusted vendors, send booking requests, and track every reply in one place.**

[**Live Site**](https://wedplan-client-seven-eosin.vercel.app/) · [**Server API**](https://wedplan-server-woad.vercel.app/) · [Server Repository](https://github.com/your-username/wedplan-server)

</div>

---

## Overview

WedPlan connects **customers**, **vendors** and **admins** on one platform.

- **Customers** browse approved wedding services, filter and sort them, submit booking requests and track their status.
- **Vendors** create a profile, publish services, accept or reject booking requests, and upgrade to a **Premium** subscription for unlimited listings.
- **Admins** moderate users and services and monitor every platform transaction.

This repository is the **Next.js client**. It also hosts Better Auth, which issues the JWT that the [Express API](https://github.com/your-username/wedplan-server) verifies.

## Links

|                   |                                                 |
| ----------------- | ----------------------------------------------- |
| Live website      | https://wedplan-client-seven-eosin.vercel.app/  |
| Live API          | https://wedplan-server-woad.vercel.app/         |
| Client repository | https://github.com/your-username/wedplan-client |
| Server repository | https://github.com/your-username/wedplan-server |

## Important features

**Public**

- Animated home page with featured services, category explorer, "Why WedPlan" and "How it works" sections
- Browse Services with search by name, category and location filters, price sorting (ascending / descending), pagination, and loading / empty states
- Private service details with an image gallery, vendor information and a booking form

**Authentication & security**

- Better Auth with email/password and Google sign-in
- Role selection (Customer or Vendor) at sign-up; password rules (6+ characters, one uppercase, one lowercase)
- Admin accounts cannot be created through registration
- Protected routes that survive page refresh, with role-based redirects so a user cannot open another role's dashboard by editing the URL
- Blocked users lose access to protected features

**Customer dashboard**

- Overview statistics, full booking history, booking details, and cancellation of pending requests

**Vendor dashboard**

- Overview statistics, add / edit / delete services with image upload, availability toggle, approval status
- Booking requests with one-time accept / reject
- Subscription page with Free and Premium plans, Stripe Checkout upgrade, cancellation and payment history

**Admin dashboard**

- Platform statistics, user management (search, role filter, details, block / unblock)
- Service moderation (approve, reject, change status, delete) and a read-only transactions table

**Quality**

- Fully responsive on desktop, tablet and mobile
- Toast notifications, skeleton loaders, error and empty states, accessible forms
- Motion animations with `prefers-reduced-motion` support

## Technology stack

| Layer          | Technology                                             |
| -------------- | ------------------------------------------------------ |
| Framework      | Next.js (App Router), React, TypeScript                |
| Styling        | Tailwind CSS v4, ShadCN-style components, Lucide icons |
| Animation      | Motion (Framer Motion)                                 |
| Authentication | Better Auth with the JWT plugin                        |
| Database       | MongoDB (Better Auth collections)                      |
| Payments       | Stripe Checkout (test mode)                            |
| Image hosting  | ImgBB (uploaded through a server route)                |
| Notifications  | Sonner                                                 |

## Project structure

```
app/
  api/auth/[...all]/   Better Auth handler
  api/upload/          ImgBB upload proxy (API key stays on the server)
  dashboard/           vendor, customer and admin areas
  services/            browse and service details
  signin/  signup/  payment/
components/            UI, navbar, footer, shared widgets
hooks/                 data fetching and current user
lib/                   auth config, API client, types, utilities
```

## Getting started

### Prerequisites

- Node.js 20 or newer
- A MongoDB Atlas database
- Google OAuth credentials and an ImgBB API key
- The [WedPlan server](https://github.com/your-username/wedplan-server) running locally

### Installation

```bash
git clone https://github.com/your-username/wedplan-client.git
cd wedplan-client
npm install
cp .env.example .env.local
npm run dev
```

The app runs at **http://localhost:3000**.

### Environment variables

Create `.env.local` from `.env.example`:

| Variable               | Description                                                    |
| ---------------------- | -------------------------------------------------------------- |
| `BETTER_AUTH_SECRET`   | Long random string (`openssl rand -base64 32`)                 |
| `BETTER_AUTH_URL`      | Public URL of this app, e.g. `http://localhost:3000`           |
| `NEXT_PUBLIC_APP_URL`  | Same public URL, used for metadata                             |
| `NEXT_PUBLIC_API_URL`  | Public URL of the Express API, e.g. `http://localhost:5000`    |
| `MONGODB_URI`          | MongoDB connection string (same database as the server)        |
| `MONGODB_DB`           | Database name, e.g. `wedplan`                                  |
| `GOOGLE_CLIENT_ID`     | Google OAuth client ID                                         |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret                                     |
| `IMGBB_API_KEY`        | ImgBB API key (server-side only, never exposed to the browser) |

Only the two `NEXT_PUBLIC_` values are exposed to the browser, and they are plain URLs. All secrets stay on the server.

**Google OAuth setup**

- Authorised JavaScript origin: `http://localhost:3000` and your live client URL
- Authorised redirect URI: `{BETTER_AUTH_URL}/api/auth/callback/google`

### Scripts

| Command             | Description                                        |
| ------------------- | -------------------------------------------------- |
| `npm run dev`       | Start the development server                       |
| `npm run build`     | Create a production build                          |
| `npm run start`     | Run the production build                           |
| `npm run typecheck` | Run the TypeScript compiler without emitting files |

## How authentication works

1. Better Auth runs inside this Next.js app and stores users and sessions in MongoDB.
2. After sign-in, the client requests a short-lived **JWT** from Better Auth.
3. Every API call sends it as `Authorization: Bearer <token>` to the Express server.
4. The server verifies the token against this app's JWKS endpoint (`/api/auth/jwks`), then loads the user from MongoDB and checks role and blocked state itself. Nothing sent by the browser is trusted for permissions.

## Deployment (Vercel)

1. Import the repository into Vercel.
2. Add every variable from the table above, using your live URLs for `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL` and `NEXT_PUBLIC_API_URL`.
3. In MongoDB Atlas, allow network access from `0.0.0.0/0`.
4. In Google Cloud Console, add the live redirect URI `https://<your-domain>/api/auth/callback/google`.
5. Redeploy after changing any environment variable.

## Demo accounts

Seeded demo data for evaluation (created by the server's `npm run seed`):

| Role     | Email                  | Password      |
| -------- | ---------------------- | ------------- |
| Admin    | `admin@wedplan.com`    | `Admin123`    |
| Vendor   | `vendor@wedplan.com`   | `Vendor123`   |
| Customer | `customer@wedplan.com` | `Customer123` |

Stripe runs in **test mode**. Pay with card `4242 4242 4242 4242`, any future expiry date and any CVC.

## Author

**Atef Akbar Ezaz** — Junior Full-Stack Developer
Portfolio: https://atef-akbar-ezaz.vercel.app
