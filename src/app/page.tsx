import { WishCard } from "@/components/wishlist/WishCard";
import { AppShell } from "@/components/layout/AppShell";
import { getWishes, type WishPageResult } from "@/app/actions/wishes.actions";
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
import { Pagination } from "@/components/ui/pagination";
import { Suspense } from "react";

type SearchParamValue = string | string[] | undefined;

type HomeSearchParams = {
  category?: SearchParamValue;
  purchased?: SearchParamValue;
  page?: SearchParamValue;
};

function getSearchParamValues(value: SearchParamValue): string[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function getSearchParamValue(value: SearchParamValue): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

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
  searchParams: Promise<HomeSearchParams>;
}) {
  const session = await auth();
  const {
    category: selectedCategoryParam,
    purchased: selectedPurchasedParam,
    page: selectedPageParam,
  } = await searchParams;

  const activeCategories = [
    ...new Set(
      getSearchParamValues(selectedCategoryParam)
        .map((category) => category.trim().toLowerCase())
        .filter(Boolean),
    ),
  ];
  const activePurchased = getSearchParamValue(selectedPurchasedParam) === "1";
  const parsedPage = Number.parseInt(
    getSearchParamValue(selectedPageParam) ?? "",
    10,
  );
  const requestedPage =
    Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  let wishPage: WishPageResult = {
    wishes: [],
    total: 0,
    page: 1,
    totalPages: 1,
  };
  let sharing: Awaited<ReturnType<typeof getWishlistSharing>> = {
    sharedWith: [],
    sharedBy: [],
  };
  let categories: CategoryItem[] = [];

  if (session?.user?.id) {
    [wishPage, sharing, categories] = await Promise.all([
      getWishes({
        categories: activeCategories,
        purchased: activePurchased,
        page: requestedPage,
      }),
      getWishlistSharing(),
      getCategories(),
    ]);
  }

  const mergedCategories = mergeCategories(categories);
  const paginatedWishes = wishPage.wishes;
  const currentPage = wishPage.page;
  const totalPages = wishPage.totalPages;

  const buildHomeHref = ({
    categories = activeCategories,
    purchased = activePurchased,
    page = 1,
  }: {
    categories?: string[];
    purchased?: boolean;
    page?: number;
  } = {}) => {
    const params = new URLSearchParams();

    for (const category of categories) {
      params.append("category", category);
    }

    if (purchased) {
      params.set("purchased", "1");
    }

    if (page > 1) {
      params.set("page", String(page));
    }

    const query = params.toString();

    return query ? `/?${query}` : "/";
  };

  const getPageHref = (page: number) => buildHomeHref({ page });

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
      <main className="max-w-[1580px] px-4 pb-28 pt-6 sm:px-7 lg:ml-72 lg:px-10 lg:pb-10 lg:pt-10">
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
          aria-label="Filter wishes"
        >
          <Link
            href={buildHomeHref({ categories: [], purchased: false })}
            className={
              activeCategories.length === 0 && !activePurchased
                ? activeFilterClass
                : inactiveFilterClass
            }
          >
            All items
          </Link>
          {mergedCategories.map((category) => {
            const isActive = activeCategories.includes(category.key);
            const nextCategories = isActive
              ? activeCategories.filter((key) => key !== category.key)
              : [...activeCategories, category.key];

            return (
              <Link
                key={category.key}
                href={buildHomeHref({ categories: nextCategories })}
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
          <Link
            href={buildHomeHref({ purchased: !activePurchased })}
            className={
              activePurchased ? activeFilterClass : inactiveFilterClass
            }
          >
            Purchased
          </Link>
        </section>
        <section className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {paginatedWishes.length === 0 ? (
            <div className="col-span-12 sm:col-span-6 lg:col-span-4 xl:col-span-3 2xl:col-span-2 p-8 text-center text-stone-500 dark:text-stone-400">
              <p>
                {activeCategories.length > 0 && activePurchased
                  ? "No purchased wishes match the selected categories."
                  : activeCategories.length > 0
                    ? "No wishes in the selected categories yet."
                    : activePurchased
                      ? "No purchased wishes yet."
                      : "Add your first wish using the form above."}
              </p>
            </div>
          ) : (
            paginatedWishes.map((wish) => (
              <WishCard key={wish.id} wish={wish} />
            ))
          )}
        </section>
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          getPageHref={getPageHref}
        />
      </main>
    </AppShell>
  );
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<HomeSearchParams>;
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
