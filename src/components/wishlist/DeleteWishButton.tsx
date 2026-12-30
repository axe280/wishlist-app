"use client";

import { useRouter } from "next/navigation";
import { deleteWish } from "@/app/actions/wishes.actions";

interface DeleteWishButtonProps {
  wishId: string;
}

export function DeleteWishButton({ wishId }: DeleteWishButtonProps) {
  const router = useRouter();

  const handleDelete = async () => {
    await deleteWish(wishId);
    router.push("/");
  };

  return (
    <button
      aria-label="Delete wish"
      className="border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-950 dark:bg-[#1d1b19] dark:text-red-300 dark:hover:bg-red-950/30"
      onClick={handleDelete}
      type="button"
    >
      ⌫ <span className="sr-only sm:not-sr-only">Delete</span>
    </button>
  );
}
