import { getWishById } from "@/app/actions/wishes.actions";
import { EditWishForm } from "@/components/wishlist/EditWishForm";
import { notFound } from "next/navigation";
import { Suspense } from "react";

async function EditWishContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const wish = await getWishById(id);

  if (!wish || !wish.isOwner) {
    notFound();
  }

  return <EditWishForm initialData={wish} />;
}

export default function EditWishPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="min-h-screen bg-stone-50 px-4 py-6 text-stone-900">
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
