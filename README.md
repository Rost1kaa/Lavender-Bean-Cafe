# Lavender Bean Cafe

Production-ready cafe e-commerce app with Next.js App Router, TypeScript, Tailwind, Prisma, Supabase Auth/Postgres, Stripe Checkout, Cloudinary signed uploads, next-intl, and role-protected admin/customer panels.

## Stack

- Next.js 16 App Router (14+ compatible requirement met)
- TypeScript
- Tailwind CSS
- shadcn/ui-style components (`components/ui/*`)
- Prisma ORM
- Supabase Postgres + Supabase Auth
- Cloudinary (signed direct uploads)
- Stripe Checkout + webhook verification
- next-intl (`ka` default, `en` secondary)
- Zod validation on all write endpoints

## Key Routes

Public:
- `/` home
- `/menu`
- `/menu/[slug]`
- `/contact`

Auth:
- `/auth/login`
- `/auth/register`

Customer:
- `/account/profile`
- `/account/orders`
- `/account/orders/[id]`
- `/checkout`

Admin:
- `/admin/dashboard`
- `/admin/categories`
- `/admin/products`
- `/admin/orders`
- `/admin/messages`

API:
- `/api/messages`
- `/api/account/profile`
- `/api/checkout/session`
- `/api/stripe/webhook`
- `/api/cloudinary/signature`
- `/api/admin/*`

## Project Structure

```text
app/
  [locale]/
    (public)/
      page.tsx
      menu/page.tsx
      menu/[slug]/page.tsx
      contact/page.tsx
    auth/login/page.tsx
    auth/register/page.tsx
    account/profile/page.tsx
    account/orders/page.tsx
    account/orders/[id]/page.tsx
    admin/dashboard/page.tsx
    admin/categories/page.tsx
    admin/products/page.tsx
    admin/orders/page.tsx
    admin/messages/page.tsx
    checkout/page.tsx
    checkout/success/page.tsx
    checkout/cancel/page.tsx
  api/
    messages/route.ts
    account/profile/route.ts
    checkout/session/route.ts
    stripe/webhook/route.ts
    cloudinary/signature/route.ts
    admin/... (categories/products/orders/messages)
components/
  ui/
  layout/
  cart/
  menu/
  forms/
  account/
  admin/
i18n/
  routing.ts
  navigation.ts
  request.ts
messages/
  ka.json
  en.json
lib/
  prisma.ts
  auth.ts
  api-auth.ts
  validations/*
prisma/
  schema.prisma
  migrations/20260218143000_init/migration.sql
scripts/
  seed.ts
supabase/
  schema.sql
middleware.ts
```

## Environment Variables

Copy `.env.example` to `.env` and set:

- `DATABASE_URL`
- `DIRECT_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `NEXT_PUBLIC_SITE_URL`
- `FORMSPREE_ENDPOINT` (optional; for contact email forwarding)

## Local Run

```bash
npm install
npm run prisma:generate
npm run prisma:migrate
npm run seed
npm run dev
```

Open `http://localhost:3000`.

## Prisma + Supabase Setup

1. Create Supabase project.
2. Put connection URLs in `.env` (`DATABASE_URL`, `DIRECT_URL`).
3. Run Prisma migrations:
   - `npm run prisma:generate`
   - `npm run prisma:migrate`
4. In Supabase SQL editor run `supabase/schema.sql` to apply RLS policies + auth trigger.

## Stripe Webhook (Local)

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Use produced signing secret for `STRIPE_WEBHOOK_SECRET`.

## Admin Access

User role is stored in `profiles.role` (`admin` | `user`).

To promote a user:

```sql
update public.profiles set role = 'admin' where email = 'admin@example.com';
```

## Deployment (Vercel)

1. Push repository.
2. Import project in Vercel.
3. Add all env vars from `.env.example` in Vercel Project Settings.
4. Configure Stripe webhook endpoint to:
   - `https://<your-domain>/api/stripe/webhook`
5. Set `NEXT_PUBLIC_SITE_URL` to production domain.
6. Deploy.
7. Promote the first admin user in Supabase SQL editor:

```sql
update public.profiles
set role = 'admin'
where email = 'admin@example.com';
```

## Production Checklist

1. Apply DB schema and policies in Supabase:
   - Run Prisma migrations (`npm run prisma:migrate`)
   - Run `supabase/schema.sql` in Supabase SQL Editor (RLS + trigger)
2. Seed starter data (optional):
   - `npm run seed`
3. Set Vercel environment variables for Production and Preview.
4. Set Stripe webhook endpoint in Stripe Dashboard:
   - `https://<your-domain>/api/stripe/webhook`
5. Set Cloudinary credentials in Vercel env.
6. Deploy and smoke test:
   - `/menu`, `/contact`, `/auth/register`, `/checkout`, `/admin/dashboard`
7. Promote admin user in `public.profiles` after first sign-up.

## Contact + Formspree Setup

The contact form always saves to your database via `/api/messages`.  
If `FORMSPREE_ENDPOINT` is set, the same message is also forwarded to Formspree.

1. Create a form in Formspree.
2. Copy the endpoint (example: `https://formspree.io/f/xxxxabcd`).
3. Add it to `.env` and Vercel env:

```env
FORMSPREE_ENDPOINT="https://formspree.io/f/<your-form-id>"
```

4. Redeploy (or restart local dev server).

## Security

- `/admin` and `/account` protected in `middleware.ts` (session + role checks server-side).
- Supabase RLS policies enforce data access boundaries.
- All write endpoints use Zod validation.
- Stripe webhook signature is verified before order status updates.
- Cloudinary uploads use server-generated signatures only.
