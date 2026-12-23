# Xilvora Ink — Academic Publishing Platform

**Tagline:** *Knowledge, published beautifully.*

Xilvora Ink is a client-side academic publishing platform built with React 18, TypeScript, Vite 6, Tailwind CSS, Zustand, React Hook Form, Zod, Framer Motion, and Recharts. Its visual system (`Outfit` sans-serif UI + `Newsreader` editorial serif, `#FFFFFF` / `#F7F7F7` / `#F6F3F2` light surfaces paired with `#050505` dark ink bands and `#D8FD34` neon lime highlights) follows the supplied design specification and Stitch screen references.

## Important Demonstration Notice

All journals, peer-reviewed articles, monographs, DOIs (`10.0000/demo.*`), ISSNs, ISBNs, usage analytics, author metrics, APC calculations, manuscript submissions, researcher accounts, and book checkout transactions operate strictly as client-side demonstrations persisted to browser `localStorage` (`xilvora_publishing_store_v2`). No external payments, manuscripts, or user credentials are transmitted.

## Local Development

```bash
pnpm install
pnpm run dev
```

## Type-Checking & Production Build

```bash
pnpm run typecheck
pnpm run build
pnpm run preview
```

## GitHub Pages Deployment

Automatically built and deployed to GitHub Pages via [deploy.yml](.github/workflows/deploy.yml) on every push to `main`:

- Repository: `https://github.com/kohlirupesh19/xilvoraink`
- Live URL: `https://kohlirupesh19.github.io/xilvoraink/`

## Key Routes & Workflows

- `/` — Editorial homepage (hero search, showcase metrics band, subject grid, best-selling books carousel, featured journals, New & Noteworthy tabs, 5-step author journey, OA spotlight, librarian suite, news, testimonials, global standards strip)
- `/journals`, `/journals/:slug`, `/journals/:slug/issues`, `/journals/:slug/editorial-board` — A–Z journal directory, flagship journal portal, filterable volume/issue archives, and editorial boards
- `/articles`, `/articles/:slug`, `/articles/:slug/pdf` — Article discovery and 3-column academic reading workspace with live outline, citation tools, figures/tables, text size & dyslexia-friendly toggles, and printable PDF proof view
- `/books`, `/books/:slug`, `/books/:slug/chapters/:chapter`, `/series` — Searchable books catalog with faceted price slider, format selector, Look Inside preview modal, and chapter readers
- `/authors`, `/submit`, `/author/submissions` — Author hub with live Journal Matcher & APC Waiver Calculator, 10-step manuscript submission wizard with local draft saving, and submission tracker
- `/librarians`, `/institutions` — Institutional packages, Recharts COUNTER Release 5.1 usage chart, real downloadable sample MARC21/KBART/COUNTER files, and licensing inquiry form
- `/login`, `/register`, `/account`, `/cart`, `/checkout`, `/order-confirmation/:id` — Demo authentication, saved reading library, cart with `SCHOLAR15` / `LIBRARY20` promo codes, and simulated checkout
- `/about`, `/open-access`, `/policies/:policyKey`, `/faq`, `/events`, `/news`, `/sitemap` — Governance, UN SDG sustainability showcase, legal/editorial policies, FAQ, and platform sitemap
