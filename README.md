# Wishful — Family Wishlist

A mobile-first family wishlist web app. Each signed-in member keeps a private wishlist organized with color-coded categories, adds wishes with prices, currencies, product links, photos, and category tags, and can share their list read-only with other registered family members.

![Next.js](https://img.shields.io/badge/Next.js-16-black)
![React](https://img.shields.io/badge/React-19-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-336791)

## Features

- **Google sign-in** via Auth.js (next-auth v5) with Drizzle adapter and database sessions
- **One wishlist per user**, created automatically on first use
- **Wishes** — title, description, price (stored as integer minor units), currency (default `EUR`), product URL, single image, status (`active`, `purchased`, `archived`)
- **Photo uploads** to Vercel Blob with client-side preview (`JPEG`, `PNG`, `WebP`, max 5 MB)
- **Categories** — owner-managed, unique per wishlist, fixed color palette (`violet`, `sky`, `rose`, `amber`, `emerald`), many-to-many with wishes; deleting a category never deletes wishes; shared categories can be assigned to your own wishes while remaining view-only in category management
- **Wish detail, edit, and delete** screens; purchased/archived wishes stay visible with a faded "ghost" treatment
- **Category filtering** on the home grid, including a merged category view across shared lists
- **Sharing** — owners can share their list view-only with other registered users and revoke access
- **Light / dark theme** with system preference detection and `localStorage` persistence
- **English UI**, responsive layout, mobile navigation

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Server Actions, Turbopack) |
| Language | TypeScript |
| UI | React 19, Tailwind CSS 4 |
| Database | PostgreSQL (Neon serverless driver) |
| ORM | Drizzle ORM + Drizzle Kit |
| Auth | Auth.js / next-auth v5 (Google provider) |
| File storage | Vercel Blob |
| Linting | ESLint (Next.js config) |

## Getting Started

### Prerequisites

- Node.js 20+
- A PostgreSQL database (e.g. [Neon](https://neon.tech))
- A Google OAuth client (Client ID + Secret)
- A Vercel Blob read/write token

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Pooled PostgreSQL connection string used at runtime |
| `DATABASE_URL_UNPOOLED` | Yes (for migrations) | Direct connection string used by `drizzle-kit` |
| `AUTH_SECRET` | Yes | Signing secret for Auth.js |
| `AUTH_GOOGLE_ID` | Yes | Google OAuth Client ID |
| `AUTH_GOOGLE_SECRET` | Yes | Google OAuth Client Secret |
| `NEXT_PUBLIC_APP_URL` | Recommended | Public base URL of the app |
| `BLOB_READ_WRITE_TOKEN` | Yes (for uploads) | Server-side token for Vercel Blob uploads |

> `.env.local` is git-ignored. Never commit real secrets.

### 3. Run database migrations

The Drizzle schema lives in `src/db/schema.ts` and generated migrations live in `drizzle/`.

```bash
npm run db:migrate
```

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with Google.

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | Generate a new migration from schema changes |
| `npm run db:migrate` | Apply pending migrations to the database |
| `npm run db:studio` | Open Drizzle Studio to browse data |

## Project Structure

```text
src/
  app/
    page.tsx                  Home grid: wishes, category filters, auth gate
    categories/               Categories management page
    wishes/
      new/                    Add-wish page
      [id]/                   Wish detail page
      edit/[id]/              Edit-wish page
    actions/                  Server actions
      wishes.actions.ts       List, get, add, edit, delete wishes
      categories.actions.ts   List, create, update, delete categories
      sharing.actions.ts      List, share, unshare wishlist members
      image.actions.ts        Delete uploaded images from Blob
    api/
      auth/[...nextauth]/     Auth.js route handler
      upload/                 Image upload endpoint (Vercel Blob)
    layout.tsx                Root layout, fonts, theme init script
    globals.css               Tailwind theme tokens and base styles
  components/
    layout/                   AppShell, settings dialog
    auth/                     Sign-in / sign-out buttons
    wishlist/                 Wish cards, forms, photo field, categories manager, sharing UI
    ui/                       Reusable primitives (button, input, modal, nav, icons...)
  db/
    schema.ts                 Drizzle schema and relations
    index.ts                  Neon + Drizzle client
    migrations/               Legacy migrations directory
  lib/                        Shared helpers (categories palette, theme, utils)
  types.ts                    Shared UI types
drizzle/                      Applied Drizzle migration output
docs/
  PROJECT_PLAN.md             Product scope and delivery roadmap
  ARCHITECTURE.md             Folder conventions, data model, permissions
```

## Data Model

| Table | Description |
| --- | --- |
| `users` | Signed-in family members |
| `accounts`, `sessions`, `verification_tokens` | Auth.js adapter tables |
| `wishlists` | One private list per owner (`owner_id` unique) |
| `categories` | Owner-created groups with a color; unique name per wishlist |
| `wishes` | Saved item with price (`price_amount` in minor units), `currency`, status, optional image and product URL |
| `wish_categories` | Join table for many categories per wish |
| `wish_photos` | Ordered photo gallery (schema present; wish currently stores a single `image_url`) |
| `comments` | Schema present for future wish discussion |
| `wishlist_members` | View-only sharing (`role = viewer`) |

Rules enforced by the app/schema:

- Wishes, categories, and sharing are scoped to the signed-in user; shared lists are read-only.
- `price_amount` must be non-negative; money is stored as integers to avoid rounding issues.
- Deleting a wishlist cascades to its categories, wishes, photos, comments, and members.
- Deleting a category cascades only to its links in `wish_categories`, never to wishes.

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the full specification and permission rules.

## Notes & Known Limitations

- The image upload route (`POST /api/upload`) currently attributes uploads to a hardcoded default user and accepts `file` as multipart form data. Wire it to the authenticated session before production use.
- Photo compression described in the docs is not yet implemented; files are validated for type and size (≤ 5 MB) only.
- `comments` and `wish_photos` tables exist in the schema, but UI flows for comments and multi-photo galleries are not built yet.
- Documentation mentions Zod, but validation is currently implemented in server actions without Zod.
