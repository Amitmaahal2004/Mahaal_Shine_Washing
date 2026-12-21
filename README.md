# Maahal SYNDICATE — Premium Car Wash & Detailing Platform

A production-ready, full-stack automotive detailing brand website, real-time online booking system, live wash-bay status tracker, and secure admin dashboard built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Framer Motion**, **Recharts**, and **Prisma ORM**.

## Quick Start (Local Development)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables (`.env` is pre-generated locally; copy `.env.example` on a new machine):
   - `DATABASE_URL` (SQLite `file:./dev.db` for zero-setup dev)
   - `AUTH_SECRET` (random 32-byte hex string)
   - `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME`
3. Push database schema & seed sample data:
   ```bash
   npm run db:setup
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Switching to PostgreSQL in Production

This repository ships with both:
- `prisma/schema.prisma` (active SQLite schema for instant local execution)
- `prisma/schema.postgresql.prisma` (mirror PostgreSQL schema)
- `docker-compose.yml` (ready-to-run PostgreSQL 17 container)

To deploy with PostgreSQL:
```bash
docker compose up -d
cp prisma/schema.postgresql.prisma prisma/schema.prisma
# Update DATABASE_URL in .env to:
# DATABASE_URL="postgresql://maahal:change_me_in_production@localhost:5432/maahal_syndicate?schema=public"
npx prisma generate
npx prisma db push
npm run db:seed
npm run build
npm run start
```

## Key Routes

- `/` — Full luxury brand homepage (Hero, About, AJAX-filtered Services, Pricing Calculator & Matrix, Why Choose Us, How It Works, Reviews, Interactive Before/After Gallery, FAQ, Location & Contact)
- `/services` & `/services/[slug]` — SEO-friendly services directory and detail pages
- `/book` — 6-step Online Booking System with live AJAX slot availability, duplicate/double-booking prevention, honeypot anti-spam, unique Booking ID generation, admin notification, and WhatsApp summary link
- `/track` — Live Booking Status Tracker (Booking ID + Mobile Number)
- `/admin/login` — Protected Admin Sign In (default seeded email: `admin@maahalsyndicate.com`, password from `.env`)
- `/admin` — Analytics Overview (KPIs, Recharts charts, upcoming appointments, notification inbox)
- `/admin/bookings` — Debounced search, filters, pagination, inline status changes, edit/delete, CSV export
- `/admin/services` — Dynamic services & vehicle-tier pricing CRUD + image uploads
- `/admin/slots` — Time slot capacity management & blocked studio holidays
- `/admin/gallery` — Before/After pairs, photos & studio videos CRUD + secure image upload
- `/admin/reviews` — Testimonials CRUD
- `/admin/settings` — Live business info, WhatsApp number, Google Maps embed, currency, social links & SEO metadata
