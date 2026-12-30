import { getMyCategories } from "@/app/actions/categories.actions";
import { WishForm } from "@/components/wishlist/WishForm";
import { Suspense } from "react";

async function NewWishContent() {
  const categories = await getMyCategories();

  return <WishForm categories={categories} />;
}

export default function NewWishPage() {
  return (
    <div className="min-h-screen bg-stone-50 px-4 py-6 text-stone-900 dark:bg-[#161513] dark:text-stone-100">
      <Suspense
        fallback={
          <div className="p-4 h-screen flex flex-col justify-center items-center">
            Loading...
          </div>
        }
      >
        <NewWishContent />
      </Suspense>
    </div>
  );
}
