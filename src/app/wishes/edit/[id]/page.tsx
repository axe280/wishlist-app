import { getWishById } from "@/app/actions/wishes.actions";
import { getMyCategories } from "@/app/actions/categories.actions";
import { EditWishForm } from "@/components/wishlist/EditWishForm";
import { notFound } from "next/navigation";
import { Suspense } from "react";

async function EditWishContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [wish, categories] = await Promise.all([
    getWishById(id),
    getMyCategories(),
  ]);

  if (!wish || !wish.isOwner) {
    notFound();
  }

  return <EditWishForm initialData={wish} categories={categories} />;
}

export default function EditWishPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="min-h-screen bg-stone-50 px-4 py-6 text-stone-900 dark:bg-[#161513] dark:text-stone-100">
      <Suspense
        fallback={
          <div className="p-4 h-screen flex flex-col justify-center items-center">
            Loading...
          </div>
        }
      >
        <EditWishContent params={params} />
      </Suspense>
    </div>
  );
}
