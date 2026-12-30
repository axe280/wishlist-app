"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  editWish,
  deleteWish,
  type WishListItem,
} from "@/app/actions/wishes.actions";
import { categoryColorStyle } from "@/lib/categories";
import { CheckIcon } from "@/components/ui/icons";

interface WishCardProps {
  wish: WishListItem;
}

export function WishCard({ wish }: WishCardProps) {
  const router = useRouter();
  const [isPurchased, setIsPurchased] = React.useState(wish.purchased);

  const togglePurchased = async () => {
    setIsPurchased(!isPurchased);
    await editWish(wish.id, {
      title: wish.title,
      description: wish.description,
      price: wish.price,
      categoryIds: wish.categories.map((category) => category.id),
      image: wish.image,
      productUrl: wish.productUrl,
      status: isPurchased ? "active" : "purchased",
    });
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this wish?")) {
      await deleteWish(wish.id);
    }
  };

  const handleEdit = () => {
    router.push(`/wishes/edit/${wish.id}`);
  };

  const hasProductLink = Boolean(wish.productUrl);
  const titleHref = hasProductLink ? wish.productUrl : `/wishes/${wish.id}`;

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-xl border bg-white transition hover:-translate-y-0.5 hover:shadow-sm dark:bg-[#1d1b19] ${wish.purchased || isPurchased ? "border-emerald-200 dark:border-emerald-900" : "border-stone-200 dark:border-stone-800"}`}
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-white dark:bg-white">
        {wish.image ? (
          <div
            aria-label={wish.title}
            className={`size-full bg-contain bg-no-repeat bg-center transition duration-500 group-hover:scale-[1.03] ${isPurchased ? "opacity-45 grayscale" : ""}`}
            role="img"
            style={{ backgroundImage: `url(${wish.image})` }}
          />
        ) : (
          <div className="grid size-full place-items-center text-4xl text-stone-400">
            ⌑
          </div>
        )}

        <div
          className={`absolute left-3 top-3 flex flex-wrap gap-1.5 ${wish.isOwner ? "max-w-[calc(100%-4.25rem)]" : "max-w-[calc(100%-1.5rem)]"}`}
        >
          {wish.categories.length ? (
            wish.categories.map((category) => (
              <span
                className="category-chip rounded px-2.5 py-1 text-xs font-medium ring-1 ring-black/5"
                key={category.id}
                style={categoryColorStyle(category.color)}
              >
                {category.name}
              </span>
            ))
          ) : (
            <span className="rounded bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-500 ring-1 ring-black/5 dark:bg-stone-800 dark:text-stone-400">
              Uncategorized
            </span>
          )}
        </div>

        {isPurchased && (
          <span className="absolute bottom-3 right-3 rounded bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white">
            Purchased
          </span>
        )}

        <span className="absolute bottom-3 left-3 rounded bg-stone-900/80 px-2.5 py-1 text-xs font-semibold text-white">
          {wish.isOwner ? "You" : wish.author.name || wish.author.email}
        </span>

        {wish.isOwner && (
          <button
            aria-label={`Delete ${wish.title}`}
            className="absolute right-3 top-3 grid size-7 place-items-center rounded bg-red-700 text-base text-white transition hover:bg-black"
            onClick={handleDelete}
            title="Delete wish"
            type="button"
          >
            ✕
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h2
            className={`min-w-0 text-[15px] font-semibold leading-snug tracking-tight ${isPurchased ? "text-stone-500 line-through dark:text-stone-400" : "text-stone-900 dark:text-stone-100"}`}
          >
            <a
              className="line-clamp-2 hover:underline"
              href={titleHref}
              rel={hasProductLink ? "noreferrer" : undefined}
              target={hasProductLink ? "_blank" : undefined}
            >
              {wish.title}
            </a>
          </h2>
          <span className="shrink-0 rounded-full bg-stone-100 px-2.5 py-1 text-sm font-semibold text-stone-800 dark:bg-stone-800 dark:text-stone-100">
            {wish.price}
          </span>
        </div>

        {wish.description && (
          <p className="mt-2 line-clamp-2 text-sm leading-5 text-stone-500 dark:text-stone-400">
            {wish.description}
          </p>
        )}

        {wish.isOwner && (
          <div className="mt-auto flex items-center gap-2 pt-4">
            <button
              className="flex-1 rounded-lg bg-stone-100 px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
              onClick={handleEdit}
              title="Edit wish"
              type="button"
            >
              Edit
            </button>
            <button
              aria-label={
                isPurchased
                  ? `Mark ${wish.title} as not purchased`
                  : `Mark ${wish.title} as purchased`
              }
              aria-pressed={isPurchased}
              className={`grid size-9 shrink-0 place-items-center rounded-lg transition ${
                isPurchased
                  ? "bg-emerald-600 text-white hover:bg-emerald-700"
                  : "bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
              }`}
              onClick={togglePurchased}
              title={
                isPurchased ? "Mark as not purchased" : "Mark as purchased"
              }
              type="button"
            >
              <CheckIcon className="size-4" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
