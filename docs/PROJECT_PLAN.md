# Family Wishlist — Product Plan

## Purpose

Each family member keeps one ongoing wishlist, organised with personal categories. They can add items manually or from a product link, attach photos and descriptions, and view selected family members' lists.

## First release

- One wishlist per account
- Create, rename, reorder, and delete categories
- Add, edit, and delete a wish
- A wish has a title, description, photo, product link, and category
- A mobile-first interface
- English as the initial interface language, with all text prepared for later translations

## Later releases

- Google sign-in
- Sharing a wishlist with specific family members
- Collaboration across shared lists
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

## Data model preview

```text
User 1—1 Wishlist 1—many Category 1—many Wish
                              \
                               1—many Comment
```

Sharing will later introduce a `wishlist_members` table: one wishlist can be shared with many users, each with a role such as viewer or editor.

## Delivery order

1. Visual prototype with sample data
2. PostgreSQL schema and category/wish persistence
3. Google sign-in and ownership rules
4. Sharing and collaboration
5. Comments and product-link import
6. Internationalisation, tests, and Vercel release
