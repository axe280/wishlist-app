# Family Wishlist — Product Plan

## Purpose

Each family member keeps one ongoing wishlist, organised with personal categories. They can add items manually or from a product link, attach photos and descriptions, and view selected family members' lists.

## First release

- One wishlist per account
- Create, rename, recolour, and delete categories. Deleting a category never deletes its wishes.
- Add, edit, archive, and delete a wish from its detail page
- A wish has a title, description, price and currency, multiple photos, product link, categories, and purchased state
- Purchased wishes remain in the grid with a deliberately faded “ghost” presentation
- A mobile-first interface
- English interface and EUR as the default currency, while every wish supports a currency of its own

## Later releases

- Google sign-in
- Sharing a wishlist with specific family members; each list is private until its owner shares it
- A combined category view across shared wishlists; shared members are viewers only
- Comments on wishes
- Product details imported from a pasted shopping link
- Additional interface languages

## Decisions made

| Area | Choice | Why |
| --- | --- | --- |
| Framework | Next.js with TypeScript and App Router | Full-stack web framework with Vercel deployment support |
| Styling | Tailwind CSS | Fast mobile-first styling without a separate stylesheet per component |
| Database | PostgreSQL on Neon via Vercel Marketplace | Managed relational data store that works well with Vercel |
| Database access | Drizzle ORM | Type-safe, lightweight, and close to SQL for learning |
| Validation | Zod | Checks that submitted data has the expected shape |
| Authentication | Auth.js with Google provider, later | Supports Google sign-in while keeping authentication in the app |
| Item status | `active`, `purchased`, or `archived` | Purchased items are visibly retained; archive is safer than accidental deletion |
| Photos | Multiple per wish, compressed before upload | Keeps the original item useful while reducing bandwidth and storage |
| Currency | EUR default, currency stored per wish | A family can save products in any currency without losing meaning |
| Visual language | 2–4 px corners, light and dark themes | Gives the app a deliberate, sharper and quieter character |

## Data model preview

```text
User 1—1 Wishlist 1—many Category many—many Wish 1—many WishPhoto
                                                     \
                                                      1—many Comment
```

Sharing will later introduce a `wishlist_members` table. One wishlist can be shared with many users; the first role is `viewer` only. A `wish_categories` join table is necessary because one wish can have several categories.

## Delivery order

1. Visual prototype with sample data
2. PostgreSQL schema and category/wish persistence, including detail, edit, archive, and delete flows
3. Multiple-photo storage and client-side compression
4. Google sign-in and ownership rules
5. Sharing, combined category view, and comments
6. Product-link import
7. Internationalisation, tests, and Vercel release
