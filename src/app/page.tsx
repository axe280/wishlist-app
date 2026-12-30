import { WishCard } from "@/components/wishlist/WishCard";
import { AppShell } from "@/components/layout/AppShell";
import { getWishes } from "@/app/actions/wishes.actions";
import { getWishlistSharing } from "@/app/actions/sharing.actions";
import {
  getCategories,
  type CategoryItem,
} from "@/app/actions/categories.actions";
import { categoryColorStyle } from "@/lib/categories";
import type { CategoryColor } from "@/types";
import Link from "next/link";
import { auth } from "@/auth";
import { SignInButton } from "@/components/auth/SignInButton";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { PlusIcon } from "@/components/ui/icons";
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

  if (!session?.user?.id) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-4">
        <SignInButton />
      </main>
    );
  }

  return (
    <AppShell
      user={{
        name: session.user.name ?? null,
        email: session.user.email ?? null,
        image: session.user.image ?? null,
      }}
      sharedWith={sharing.sharedWith}
      sharedBy={sharing.sharedBy}
      signOutSlot={<SignOutButton />}
    >
      <main className="mx-auto max-w-[1580px] px-4 pb-28 pt-6 sm:px-7 lg:ml-72 lg:px-10 lg:pb-10 lg:pt-10">
        <header className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <p className="mb-2 text-sm font-medium text-stone-500 dark:text-stone-400">
              {session.user.name ?? session.user.email}
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              All wishes
            </h1>
            <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
              Your wishes and lists shared with you.
            </p>
          </div>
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
                  className="category-dot inline-block size-2 rounded-full"
                  style={categoryColorStyle(category.color)}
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
            filteredWishes.map((wish) => <WishCard key={wish.id} wish={wish} />)
          )}
        </section>
      </main>
    </AppShell>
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
