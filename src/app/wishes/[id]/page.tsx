import Link from "next/link";
import { notFound } from "next/navigation";

import type { WishListItem } from "@/app/actions/wishes.actions";
import { deleteWish } from "@/app/actions/wishes.actions";
import { categoryColorStyle } from "@/lib/categories";

export const instant = false;

const wishes: Record<string, WishListItem> = {
  "1": {
    id: "1",
    title: "Noise-cancelling headphones",
    description:
      "For focused work and long flights. Comfortable enough for long sessions, with a warm sound profile and a useful travel case.",
    price: "€229.00",
    categories: [{ id: "1", name: "Me", color: "violet" }],
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1400&q=85",
    status: "active",
    purchased: false,
    author: { id: "demo", name: "Alex", email: "alex@example.com" },
    isOwner: true,
    productUrl: "",
  },
  "2": {
    id: "2",
    title: "Building blocks set",
    description:
      "A creative set for weekend family projects, designed for building together.",
    price: "€59.00",
    categories: [{ id: "2", name: "Children", color: "sky" }],
    status: "active",
    purchased: false,
    author: { id: "demo", name: "Alex", email: "alex@example.com" },
    isOwner: true,
    productUrl: "",
    image:
      "https://images.unsplash.com/photo-1596464716127-f2a82984de30?auto=format&fit=crop&w=1400&q=85",
  },
  "3": {
    id: "3",
    title: "Ceramic tea set",
    description:
      "Soft, everyday cups for slow mornings and sharing tea at home.",
    price: "€78.00",
    categories: [
      { id: "3", name: "Wife", color: "rose" },
      { id: "1", name: "Me", color: "violet" },
    ],
    status: "purchased",
    purchased: true,
    author: { id: "demo", name: "Alex", email: "alex@example.com" },
    isOwner: true,
    productUrl: "",
    image:
      "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=1400&q=85",
  },
};

export default async function WishDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const wish = wishes[id];

  if (!wish) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-stone-50 px-4 py-6 text-stone-900 sm:px-8 sm:py-10 dark:bg-[#161513] dark:text-stone-100">
      <div className="mx-auto max-w-6xl">
        <Link
          className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-stone-950 dark:text-stone-400 dark:hover:text-stone-100"
          href="/"
        >
          ← Back to wishlist
        </Link>
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
          <section>
            <div
              className="aspect-square bg-stone-200 dark:bg-stone-800"
              style={{
                backgroundImage: `url(${wish.image})`,
                backgroundPosition: "center",
                backgroundSize: "cover",
              }}
            />
            <div className="mt-3 grid grid-cols-3 gap-3">
              {/* Photos would come from database in a full implementation */}
            </div>
            <p className="mt-3 text-xs text-stone-500 dark:text-stone-400">
              Prototype gallery · multiple photos will be stored in a defined
              order.
            </p>
          </section>
          <section className="lg:pt-4">
            <div className="flex items-start justify-between gap-5">
              <span className="border border-stone-300 bg-white px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-stone-600 dark:border-stone-700 dark:bg-[#1d1b19] dark:text-stone-300">
                {wish.status}
              </span>
              <div className="flex gap-2">
                <button
                  aria-label="Edit wish"
                  className="border border-stone-300 bg-white px-3 py-2 text-sm font-medium hover:bg-stone-100 dark:border-stone-700 dark:bg-[#1d1b19] dark:hover:bg-stone-800"
                >
                  ✎ <span className="sr-only sm:not-sr-only">Edit</span>
                </button>
                <button
                  aria-label="Delete wish"
                  className="border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-950 dark:bg-[#1d1b19] dark:text-red-300 dark:hover:bg-red-950/30"
                  onClick={() => {
                    deleteWish(wish.id);
                    window.location.href = "/";
                  }}
                >
                  ⌫ <span className="sr-only sm:not-sr-only">Delete</span>
                </button>
              </div>
            </div>
            <h1 className="mt-7 text-4xl font-semibold tracking-tight sm:text-5xl">
              {wish.title}
            </h1>
            <p className="mt-4 text-2xl font-semibold">{wish.price}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {wish.categories.map((category) => (
                <span
                  className="category-chip px-2.5 py-1 text-xs font-medium"
                  key={category.id}
                  style={categoryColorStyle(category.color)}
                >
                  {category.name}
                </span>
              ))}
            </div>
            <div className="mt-8 border-y border-stone-200 py-6 dark:border-stone-800">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
                Description
              </h2>
              <p className="mt-3 max-w-prose leading-7 text-stone-700 dark:text-stone-300">
                {wish.description}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button className="bg-stone-900 px-4 py-3 text-sm font-semibold text-white dark:bg-amber-100 dark:text-stone-950">
                Mark as purchased
              </button>
              <button className="border border-stone-300 bg-white px-4 py-3 text-sm font-semibold hover:bg-stone-100 dark:border-stone-700 dark:bg-[#1d1b19] dark:hover:bg-stone-800">
                Archive wish
              </button>
            </div>
            <p className="mt-3 text-xs text-stone-500 dark:text-stone-400">
              These actions become persistent when the Postgres data layer is
              added.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
