import { getWishById } from "@/app/actions/wishes.actions";
import { getCategories } from "@/app/actions/categories.actions";
import { EditWishForm } from "@/components/wishlist/EditWishForm";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LoadingScreen } from "@/components/ui/loading";

async function EditWishContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [wish, categories] = await Promise.all([
    getWishById(id),
    getCategories(),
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
    <div className="min-h-screen bg-stone-100 px-4 py-6 text-stone-900 dark:bg-[#161513] dark:text-stone-100">
      <Suspense fallback={<LoadingScreen label="Loading wish" />}>
        <EditWishContent params={params} />
      </Suspense>
    </div>
  );
}
