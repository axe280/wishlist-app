"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  createCategory,
  updateCategory,
  deleteCategory,
  type CategoryItem,
} from "@/app/actions/categories.actions";
import { Input } from "@/components/ui/input";
import {
  CATEGORY_COLOR_OPTIONS,
  categoryChipClass,
  categoryDotClass,
} from "@/lib/categories";
import type { CategoryColor } from "@/types";

function ColorPicker({
  value,
  onChange,
}: {
  value: CategoryColor;
  onChange: (color: CategoryColor) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      {CATEGORY_COLOR_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-label={option.label}
          title={option.label}
          onClick={() => onChange(option.value)}
          className={`size-7 rounded-full border-2 transition ${option.swatch} ${
            value === option.value
              ? "border-stone-900 dark:border-amber-100"
              : "border-transparent opacity-70 hover:opacity-100"
          }`}
        />
      ))}
    </div>
  );
}

export function CategoriesManager({
  categories,
}: {
  categories: CategoryItem[];
}) {
  const router = useRouter();
  const ownCategories = categories.filter((category) => category.isOwner);
  const sharedCategories = categories.filter((category) => !category.isOwner);

  const [newName, setNewName] = React.useState("");
  const [newColor, setNewColor] = React.useState<CategoryColor>("violet");
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editName, setEditName] = React.useState("");
  const [editColor, setEditColor] = React.useState<CategoryColor>("violet");
  const [error, setError] = React.useState<string | null>(null);
  const [isPending, setIsPending] = React.useState(false);

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsPending(true);

    try {
      const result = await createCategory({ name: newName, color: newColor });

      if (!result.success) {
        setError(result.error);
        return;
      }

      setNewName("");
      setNewColor("violet");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not create category",
      );
    } finally {
      setIsPending(false);
    }
  };

  const startEdit = (category: CategoryItem) => {
    setError(null);
    setEditingId(category.id);
    setEditName(category.name);
    setEditColor(category.color);
  };

  const handleSave = async (categoryId: string) => {
    setError(null);
    setIsPending(true);

    try {
      const result = await updateCategory(categoryId, {
        name: editName,
        color: editColor,
      });

      if (!result.success) {
        setError(result.error);
        return;
      }

      setEditingId(null);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update category",
      );
    } finally {
      setIsPending(false);
    }
  };

  const handleDelete = async (category: CategoryItem) => {
    if (
      !window.confirm(
        `Delete category "${category.name}"? Wishes in it will be kept.`,
      )
    ) {
      return;
    }

    setError(null);
    setIsPending(true);

    try {
      const result = await deleteCategory(category.id);

      if (!result.success) {
        setError(result.error);
        return;
      }

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete category",
      );
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="rounded border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-[#1d1b19]">
        <h2 className="text-lg font-semibold tracking-tight">My categories</h2>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Create and organise categories for your wishlist.
        </p>

        <form
          className="mt-4 flex flex-wrap items-center gap-3"
          onSubmit={handleCreate}
        >
          <Input
            className="max-w-xs"
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            placeholder="New category name"
            maxLength={80}
            required
          />
          <ColorPicker value={newColor} onChange={setNewColor} />
          <button
            type="submit"
            disabled={isPending}
            className="rounded bg-stone-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:opacity-50 dark:bg-amber-100 dark:text-stone-950 dark:hover:bg-amber-200"
          >
            + Add category
          </button>
        </form>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        <div className="mt-6 space-y-2">
          {ownCategories.length === 0 ? (
            <p className="text-sm text-stone-500 dark:text-stone-400">
              No categories yet. Add your first one above.
            </p>
          ) : (
            ownCategories.map((category) => (
              <div
                key={category.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded border border-stone-200 px-3 py-2 dark:border-stone-800"
              >
                {editingId === category.id ? (
                  <>
                    <div className="flex flex-wrap items-center gap-3">
                      <Input
                        className="w-48"
                        value={editName}
                        onChange={(event) => setEditName(event.target.value)}
                        maxLength={80}
                        required
                      />
                      <ColorPicker value={editColor} onChange={setEditColor} />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleSave(category.id)}
                        className="rounded bg-stone-900 px-3 py-1.5 text-sm font-semibold text-white hover:bg-stone-700 disabled:opacity-50 dark:bg-amber-100 dark:text-stone-950"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded border border-stone-300 px-3 py-1.5 text-sm font-medium hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800"
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <span
                      className={`inline-flex items-center gap-2 rounded px-2.5 py-1 text-sm font-medium ${categoryChipClass[category.color]}`}
                    >
                      <span
                        className={`size-2 rounded-full ${categoryDotClass[category.color]}`}
                      />
                      {category.name}
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(category)}
                        className="rounded border border-stone-300 px-3 py-1.5 text-sm font-medium hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDelete(category)}
                        className="rounded border border-red-200 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-950 dark:text-red-300 dark:hover:bg-red-950/30"
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      <section className="rounded border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-[#1d1b19]">
        <h2 className="text-lg font-semibold tracking-tight">
          Shared categories
        </h2>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Categories from wishlists shared with you. These are view only.
        </p>

        <div className="mt-4 space-y-2">
          {sharedCategories.length === 0 ? (
            <p className="text-sm text-stone-500 dark:text-stone-400">
              No shared categories yet.
            </p>
          ) : (
            sharedCategories.map((category) => (
              <div
                key={category.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded border border-stone-200 px-3 py-2 dark:border-stone-800"
              >
                <span
                  className={`inline-flex items-center gap-2 rounded px-2.5 py-1 text-sm font-medium ${categoryChipClass[category.color]}`}
                >
                  <span
                    className={`size-2 rounded-full ${categoryDotClass[category.color]}`}
                  />
                  {category.name}
                </span>
                <span className="text-xs text-stone-500 dark:text-stone-400">
                  From {category.ownerName || category.ownerEmail}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
