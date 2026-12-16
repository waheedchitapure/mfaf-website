# Mercy For All Foundation

Website (and, next, the member app) for Mercy For All Foundation, a Section 8 non-profit in Pune.

## Structure

```
apps/web        Public website: React + React Router 7 (prerendered) + Vite + Tailwind
                3D hero (three.js), scroll animation (GSAP ScrollTrigger + Lenis)
                Languages: English (/), Hindi (/hi/), Urdu (/ur/, right-to-left)
apps/app        Member/admin app (next phase, Supabase)
packages/brand  Logo source (logo-mark.svg)
scripts         make-icons.mjs: renders app icons and og.png from the logo
supabase        Database migrations and rules (next phase)
```

## Commands (run in this folder)

```
npm install
npm run dev        # opens on http://localhost:5173
npm run build      # static site in apps/web/build/client
```

Needs Node 20 or newer. React Router is pinned to v7 because v8 needs Node 22.

## Editing content

- Text in all three languages: `apps/web/app/i18n/en.ts`, `hi.ts`, `ur.ts`
- Registration numbers, links, impact numbers, bank details: `apps/web/app/site.ts`
  (set `bank` once the account is open and the donate page shows it automatically)
- After changing the logo: `node scripts/make-icons.mjs`

## Deploy (Cloudflare Pages)

- Build command: `npm run build`
- Build output directory: `apps/web/build/client`
- Environment variable: `NODE_VERSION=20`
- Add the custom domain `mercyforallfoundation.org` in Pages, then point the domain's DNS to Cloudflare.

All page URLs end with `/` (for example `/hi/donate/`), which is how static hosts serve `index.html` files.

## Performance (Lighthouse, mobile, local build)

Home 91, Donate 90, Hindi 84, Urdu 80. SEO 100 and Best Practices 100 on all four.
The 3D heart loads only on devices with a real GPU, after the visitor's first touch or scroll.

## Member app (apps/app)

Installable web app (PWA) for accounts: donations with PDF receipts, expenses with bill photos, approvals, reports with Excel export, members and an activity log. Not a Play Store app.

```
npm run dev:app      # http://localhost:5190
npm run build:app    # apps/app/dist
```

Without Supabase keys it runs in **demo mode**: data stays in that browser only.

To connect the real database:
1. Create a free project at supabase.com (region: Mumbai).
2. SQL Editor → run `supabase/migrations/0001_init.sql`, then add the first admin:
   `insert into public.members (email, full_name, role) values ('you@example.com', 'Your Name', 'admin');`
3. Authentication → Email: turn on "Email OTP" (6-digit code).
4. Copy `apps/app/.env.example` to `apps/app/.env.local` and fill in the Project URL and anon key.

Roles: **admin** (everything), **approver** (approves entries), **member** (adds entries, sees reports).
Members' entries wait for approval; receipt numbers (MFA/2026-27/0001) are given on approval.
Members never see donors' PAN, phone or address.
