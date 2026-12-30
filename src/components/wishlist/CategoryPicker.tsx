"use client";

import type { CategoryItem } from "@/app/actions/categories.actions";
import { categoryColorStyle } from "@/lib/categories";
import { cn } from "@/lib/utils";

export function CategoryPicker({
  categories,
  selectedCategoryIds,
  onToggle,
}: {
  categories: CategoryItem[];
  selectedCategoryIds: string[];
  onToggle: (categoryId: string) => void;
}) {
  if (categories.length === 0) {
    return (
      <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
        No categories yet.{" "}
        <a
          className="font-medium underline underline-offset-2 hover:text-stone-900 dark:hover:text-stone-100"
          href="/categories"
        >
          Create one
        </a>
        .
      </p>
    );
  }

  const ownCategories = categories.filter((category) => category.isOwner);
  const sharedCategories = categories.filter((category) => !category.isOwner);

  const renderCategoryButton = (category: CategoryItem) => {
    const isSelected = selectedCategoryIds.includes(category.id);
    const ownerLabel = category.ownerName || category.ownerEmail;

    return (
      <button
        key={category.id}
        type="button"
        aria-pressed={isSelected}
        title={category.isOwner ? undefined : `Shared by ${ownerLabel}`}
        className={cn(
          "inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400",
          isSelected
            ? "border-stone-900 bg-stone-900 text-white shadow-sm dark:border-amber-100 dark:bg-amber-100 dark:text-stone-950"
            : "border-stone-200 bg-white text-stone-700 hover:border-stone-400 hover:bg-stone-50 dark:border-stone-700 dark:bg-transparent dark:text-stone-200 dark:hover:border-stone-500 dark:hover:bg-stone-800/60",
        )}
        onClick={() => onToggle(category.id)}
      >
        <span
          className="category-dot size-2 rounded-full"
          style={categoryColorStyle(category.color)}
        />
        {category.name}
      </button>
    );
  };

  return (
    <div className="mt-2.5 space-y-3">
      {ownCategories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {ownCategories.map(renderCategoryButton)}
        </div>
      )}

      {sharedCategories.length > 0 && (
        <div>
          <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
            Shared categories
          </p>
          <div className="flex flex-wrap gap-2">
            {sharedCategories.map(renderCategoryButton)}
          </div>
        </div>
      )}
    </div>
  );
}
