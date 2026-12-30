import Link from "next/link";
import { Suspense } from "react";
import { auth } from "@/auth";
import { getCategories } from "@/app/actions/categories.actions";
import { CategoriesManager } from "@/components/wishlist/CategoriesManager";
import { SignInButton } from "@/components/auth/SignInButton";

async function CategoriesContent() {
  const session = await auth();

  if (!session?.user?.id) {
    return (
      <div className="flex h-screen flex-col items-center justify-center p-4">
        <SignInButton />
      </div>
    );
  }

  const categories = await getCategories();

  return (
    <main className="min-h-screen bg-stone-100 px-4 py-6 text-stone-900 sm:px-8 sm:py-10 dark:bg-[#161513] dark:text-stone-100">
      <div className="mx-auto max-w-3xl">
        <Link
          className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-stone-950 dark:text-stone-400 dark:hover:text-stone-100"
          href="/"
        >
          ← Back to wishlist
        </Link>
        <header className="mt-6 mb-8">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Categories
          </h1>
          <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
            Your categories and categories from shared wishlists.
          </p>
        </header>
        <CategoriesManager categories={categories} />
      </div>
    </main>
  );
}

export default function CategoriesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen flex-col items-center justify-center p-4">
          Loading...
        </div>
      }
    >
      <CategoriesContent />
    </Suspense>
  );
}
