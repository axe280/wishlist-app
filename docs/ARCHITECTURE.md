# Architecture and Working Specification

This document is the project’s shared reference. It records why the code is arranged as it is and which work is intentionally still pending.

## Folder map

```text
src/app/                 Routes, page layouts, and server actions
src/app/wishes/[id]/     A single wish’s detail, edit, and delete screen
src/components/          Reusable visual components with no domain ownership
src/features/wishes/     Wish types, UI, validation, and feature-specific logic
src/features/categories/ Category types, UI, validation, and feature-specific logic
src/db/                  Drizzle schema, migrations, and database connection
src/lib/                 Cross-feature helpers such as formatting and image utilities
docs/                    Product decisions and technical specifications
```

Keep route-only code in `app`, business-specific code in its feature folder, and code that several features need in `lib`. This makes a feature easier to find and prevents `components` from becoming an unstructured catch-all directory.

## Current prototype boundary

The home page is a client-side prototype using sample data. Add, purchase, filtering, theme, and photo preview interactions work in the browser, but refreshes lose changes. This is intentional until we introduce the database and authentication rules.

## Planned database model

| Table | Responsibility | Important fields |
| --- | --- | --- |
| `users` | Signed-in family member | `id`, `email`, `name`, `image` |
| `wishlists` | One private list owned by a user | `id`, `owner_id`, `name` |
| `categories` | Owner-created grouping | `id`, `wishlist_id`, `name`, `color` from the fixed violet/sky/rose/amber/emerald palette |
| `wishes` | Saved desired product | `id`, `wishlist_id`, `title`, `description`, `price_amount`, `currency`, `product_url`, `status` |
| `wish_categories` | Multiple categories per wish | `wish_id`, `category_id` |
| `wish_photos` | Ordered photo gallery | `id`, `wish_id`, `url`, `position` |
| `comments` | Family discussion on a wish | `id`, `wish_id`, `author_id`, `body`, timestamps |
| `wishlist_members` | Explicit, view-only sharing | `wishlist_id`, `user_id`, `role` |

Money is stored as an integer in the smallest currency unit (for example, `24900` for €249.00), paired with an ISO currency code such as `EUR`. This avoids decimal rounding errors.

`created_at` is set by PostgreSQL. Application update actions must explicitly refresh `updated_at`; this keeps the rule visible in the code rather than relying on a hidden database trigger.

## Permission rules

- A wishlist is private by default.
- Its owner can create, edit, archive, delete, share, and manage its categories.
- A shared user can view the owner’s wishes and comments, but cannot change wishes or categories.
- A comment author can edit or delete only their own comment; the wishlist owner can moderate comments on their list.
- Deleting a category removes its links to wishes but never deletes a wish.
- Deleting a wish is a separate, deliberate action on the detail page. We will confirm it in the UI.
- Purchased and archived wishes remain in the normal list with a ghost treatment. They are never silently hidden.
- Sharing starts by showing other registered users from the database, then adding them as view-only members of a wishlist.

## Image handling

When persistent uploads are built, a browser-side compression step will resize photos to a sensible maximum dimension, encode a modern web format where possible, and then upload the result to Vercel Blob. The database stores only the resulting URLs and their display order—not the image files themselves.

## Open decisions

- Whether archived wishes appear in a dedicated view or remain hidden by default.
- The exact sharing invitation experience: email invitation, share link, or both.
- Whether product-link import begins as manual metadata entry or uses a third-party extraction service.
