import { getCategories } from "@/app/actions/categories.actions";
import { WishForm } from "@/components/wishlist/WishForm";
import { Suspense } from "react";
import { LoadingScreen } from "@/components/ui/loading";

async function NewWishContent() {
  const categories = await getCategories();

  return <WishForm categories={categories} />;
}

export default function NewWishPage() {
  return (
    <div className="min-h-screen bg-stone-100 px-4 py-6 text-stone-900 dark:bg-[#161513] dark:text-stone-100">
      <Suspense fallback={<LoadingScreen label="Loading form" />}>
        <NewWishContent />
      </Suspense>
    </div>
  );
}
