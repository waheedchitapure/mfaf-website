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
