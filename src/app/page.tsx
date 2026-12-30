import { WishCard } from "@/components/wishlist/WishCard";
import { NavItem } from "@/components/ui/nav-item";
import { MobileNav } from "@/components/ui/mobile-nav";
import { getWishes } from "@/app/actions/wishes.actions";
import { getWishlistSharing } from "@/app/actions/sharing.actions";
import {
  getCategories,
  type CategoryItem,
} from "@/app/actions/categories.actions";
import { categoryDotClass } from "@/lib/categories";
import type { CategoryColor } from "@/types";
import { ShareWishlist } from "@/components/wishlist/ShareWishlist";
import Link from "next/link";
import { auth } from "@/auth";
import { SignInButton } from "@/components/auth/SignInButton";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { Suspense } from "react";

type MergedCategory = {
  key: string;
  name: string;
  color: CategoryColor;
  isOwner: boolean;
};

function mergeCategories(categories: CategoryItem[]): MergedCategory[] {
  const merged = new Map<string, MergedCategory>();

  for (const category of categories) {
    const key = category.name.trim().toLowerCase();
    const existing = merged.get(key);

    if (!existing || (category.isOwner && !existing.isOwner)) {
      merged.set(key, {
        key,
        name: category.name,
        color: category.color,
        isOwner: category.isOwner,
      });
    }
  }

  return [...merged.values()].sort((a, b) => a.name.localeCompare(b.name));
}

async function AuthContent({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const session = await auth();
  const { category: selectedCategoryParam } = await searchParams;

  let wishes: Awaited<ReturnType<typeof getWishes>> = [];
  let sharing: Awaited<ReturnType<typeof getWishlistSharing>> = {
    sharedWith: [],
    sharedBy: [],
  };
  let categories: CategoryItem[] = [];

  if (session?.user?.id) {
    [wishes, sharing, categories] = await Promise.all([
      getWishes(),
      getWishlistSharing(),
      getCategories(),
    ]);
  }

  const mergedCategories = mergeCategories(categories);
  const activeCategory = selectedCategoryParam?.trim().toLowerCase() ?? null;
  const filteredWishes = activeCategory
    ? wishes.filter((wish) =>
        wish.categories.some(
          (category) => category.name.trim().toLowerCase() === activeCategory,
        ),
      )
    : wishes;

  const activeFilterClass =
    "inline-flex items-center gap-2 rounded border px-4 py-2 text-sm font-medium transition border-stone-900 bg-stone-900 text-white dark:border-amber-100 dark:bg-amber-100 dark:text-stone-950";
  const inactiveFilterClass =
    "inline-flex items-center gap-2 rounded border px-4 py-2 text-sm font-medium transition border-stone-200 bg-white hover:border-stone-400 dark:border-stone-700 dark:bg-[#1d1b19]";

  return (
    <main>
      {session ? (
        <div>
          <aside className="fixed inset-y-0 left-0 z-20 hidden w-72 flex-col overflow-y-auto border-r border-stone-200 bg-white px-5 py-7 dark:border-stone-800 dark:bg-[#1d1b19] lg:flex">
            <div className="mb-12 flex items-center gap-3 px-2">
              <div className="grid size-10 place-items-center rounded bg-stone-900 text-lg text-white dark:bg-amber-100 dark:text-stone-900">
                W
              </div>
              <div>
                <p className="font-semibold tracking-tight">Wishful</p>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Family wishlist
                </p>
              </div>
            </div>
            <nav className="space-y-1" aria-label="Main navigation">
              <NavItem icon="⌂" label="My wishlist" active href="/" />
              <NavItem icon="♧" label="Shared with me" />
              <NavItem icon="◇" label="Categories" href="/categories" />
            </nav>
            <ShareWishlist
              sharedWith={sharing.sharedWith}
              sharedBy={sharing.sharedBy}
            />
            <div className="mt-auto space-y-4 pt-6">
              <Link
                href="/wishes/new"
                className="flex w-full items-center gap-3 rounded px-3 py-2.5 text-sm text-stone-600 transition hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
              >
                + Add a wish
              </Link>
              <NavItem icon="⚙" label="Settings" />
              <div className="flex items-center gap-3 border-t border-stone-200 px-2 pt-5 dark:border-stone-800">
                <div className="flex flex-col gap-3 w-full">
                  {session?.user ? (
                    <>
                      <div className="flex gap-3 items-center">
                        {session.user.image && (
                          <img
                            width="96"
                            height="96"
                            src={session.user.image}
                            alt=""
                            className="size-9 rounded-full"
                          />
                        )}

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            {session.user.name}
                          </p>
                          <p className="truncate text-xs text-stone-500">
                            {session.user.email}
                          </p>
                        </div>
                      </div>

                      <div className="ml-auto">
                        <SignOutButton />
                      </div>
                    </>
                  ) : (
                    <SignInButton />
                  )}
                </div>
              </div>
            </div>
          </aside>

          <main className="mx-auto max-w-[1580px] px-4 pb-28 pt-6 sm:px-7 lg:ml-72 lg:px-10 lg:pb-10 lg:pt-10">
            <header className="flex flex-wrap items-start justify-between gap-5">
              <div>
                <p className="mb-2 text-sm font-medium text-stone-500 dark:text-stone-400">
                  {session.user?.name ?? session.user?.email}
                </p>
                <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                  All wishes
                </h1>
                <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
                  Your wishes and lists shared with you.
                </p>
              </div>
              <Link
                href="wishes/new"
                className="rounded bg-stone-900 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-700 dark:bg-amber-100 dark:text-stone-950 dark:hover:bg-amber-200"
              >
                + Add a wish
              </Link>
            </header>
            <section
              className="mt-9 flex flex-wrap items-center gap-2"
              aria-label="Filter by category"
            >
              <Link
                href="/"
                className={activeCategory ? inactiveFilterClass : activeFilterClass}
              >
                All items
              </Link>
              {mergedCategories.map((category) => {
                const isActive = activeCategory === category.key;

                return (
                  <Link
                    key={category.key}
                    href={`/?category=${encodeURIComponent(category.key)}`}
                    className={isActive ? activeFilterClass : inactiveFilterClass}
                  >
                    <span
                      className={`inline-block size-2 rounded-full ${categoryDotClass[category.color]}`}
                    />
                    {category.name}
                  </Link>
                );
              })}
            </section>
            <section className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {filteredWishes.length === 0 ? (
                <div className="col-span-12 sm:col-span-6 lg:col-span-4 xl:col-span-3 2xl:col-span-2 p-8 text-center text-stone-500 dark:text-stone-400">
                  <p>
                    {activeCategory
                      ? "No wishes in this category yet."
                      : "Add your first wish using the form above."}
                  </p>
                </div>
              ) : (
                filteredWishes.map((wish) => (
                  <WishCard key={wish.id} wish={wish} />
                ))
              )}
            </section>
          </main>

          <nav
            className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-stone-200 bg-white/95 px-2 py-2 backdrop-blur dark:border-stone-800 dark:bg-[#1d1b19]/95 lg:hidden"
            aria-label="Mobile navigation"
          >
            <MobileNav icon="⌂" label="Wishlist" active href="/" />
            <MobileNav icon="♧" label="Shared" />
            <Link
              href="/wishes/new"
              className="-mt-7 grid size-14 place-items-center rounded bg-stone-900 text-2xl text-white shadow-lg dark:bg-amber-100 dark:text-stone-950"
              aria-label="Add a wish"
            >
              +
            </Link>
            <MobileNav icon="◇" label="Categories" href="/categories" />
            <button className="flex flex-col items-center gap-0.5 px-3 py-1 text-xs text-stone-500 dark:text-stone-400">
              <span className="text-lg">☼</span>Theme
            </button>
          </nav>
        </div>
      ) : (
        <div className="p-4 h-screen flex-col flex justify-center items-center">
          <SignInButton />
        </div>
      )}
    </main>
  );
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="p-4 h-screen flex-col flex justify-center items-center">
          Loading...
        </div>
      }
    >
      <AuthContent searchParams={searchParams} />
    </Suspense>
  );
}
