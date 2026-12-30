"use client";

import * as React from "react";
import {
  editWish,
  deleteWish,
  type WishListItem,
} from "@/app/actions/wishes.actions";

interface WishCardProps {
  wish: WishListItem;
}

export function WishCard({ wish }: WishCardProps) {
  const [isPurchased, setIsPurchased] = React.useState(wish.purchased);

  const togglePurchased = async () => {
    setIsPurchased(!isPurchased);
    await editWish(wish.id, {
      title: wish.title,
      description: wish.description,
      price: wish.price,
      categories: wish.categories,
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
    window.location.href = `/wishes/edit/${wish.id}`;
  };

  return (
    <article
      className={`group overflow-hidden rounded border bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:bg-[#1d1b19] ${wish.purchased || isPurchased ? "border-emerald-200 dark:border-emerald-900" : "border-stone-200 dark:border-stone-800"}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-stone-200 dark:bg-stone-800">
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
        {isPurchased && (
          <span className="absolute left-3 top-3 rounded bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white">
            Purchased
          </span>
        )}
        {wish.isOwner && (
          <button
            aria-label={
              isPurchased
                ? `Mark ${wish.title} as not purchased`
                : `Mark ${wish.title} as purchased`
            }
            className={`absolute right-3 top-3 grid size-9 place-items-center rounded border text-base shadow-sm backdrop-blur transition ${isPurchased ? "border-emerald-600 bg-emerald-600 text-white" : "border-white/60 bg-white/85 text-stone-700 hover:bg-white"}`}
            onClick={togglePurchased}
          >
            ✓
          </button>
        )}
        {wish.isOwner && (
          <button
            className="absolute right-3 bottom-3 rounded bg-black px-2 py-1 text-xs size-9 text-white dark:bg-black dark:text-white hover:bg-black dark:hover:text-white transition"
            onClick={handleDelete}
            title="Delete wish"
          >
            ✕
          </button>
        )}
        {!wish.isOwner && (
          <span className="absolute left-3 bottom-3 rounded bg-stone-900/80 px-2.5 py-1 text-xs font-semibold text-white">
            Shared
          </span>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h2
            className={`font-semibold tracking-tight ${isPurchased ? "text-stone-500 line-through dark:text-stone-400" : ""}`}
          >
            <a className="hover:underline" href={`/wishes/${wish.id}`}>
              {wish.title}
            </a>
          </h2>
          <span className="shrink-0 text-sm font-semibold">{wish.price}</span>
        </div>
        <p className="mt-2 line-clamp-2 text-sm leading-5 text-stone-500 dark:text-stone-400">
          {wish.description}
        </p>
        <p className="mt-2 text-xs font-medium text-stone-500 dark:text-stone-400">
          Added by {wish.author.name || wish.author.email}
          {wish.isOwner && " (you)"}
        </p>
        {wish.productUrl && (
          <a
            className="mt-1 inline-block text-xs font-medium text-stone-500 underline hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
            href={wish.productUrl}
            target="_blank"
            rel="noreferrer"
          >
            Product link ↗
          </a>
        )}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {wish.categories.length ? (
            wish.categories.map((category) => (
              <span
                className={`rounded px-2.5 py-1 text-xs font-medium ${
                  {
                    Me: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-200",
                    Children:
                      "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-200",
                    Wife: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-200",
                  }[category]
                }`}
                key={category}
              >
                {category}
              </span>
            ))
          ) : (
            <span className="rounded bg-stone-100 px-2.5 py-1 text-xs text-stone-500 dark:bg-stone-800 dark:text-stone-400">
              Uncategorized
            </span>
          )}
        </div>
        {wish.isOwner && (
          <button
            className="mt-3 w-full rounded bg-slate-300 px-3 py-2 text-sm text-black hover:bg-slate-400 dark:bg-slate-900 dark:text-white transition"
            onClick={handleEdit}
            title="Edit wish"
          >
            Edit
          </button>
        )}
      </div>
    </article>
  );
}
