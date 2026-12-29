import { getWishById } from "@/app/actions/wishes.actions";
import { EditWishForm } from "@/components/wishlist/EditWishForm";
import { notFound } from "next/navigation";

export default async function EditWishPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const wish = await getWishById(id);

  if (!wish) notFound();

  return (
    <div className="min-h-screen bg-stone-50 px-4 py-6 text-stone-900">
      <EditWishForm initialData={wish} />
    </div>
  );
}
