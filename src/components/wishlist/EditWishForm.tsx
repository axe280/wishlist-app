"use client";

import * as React from "react";
import type { WishCategory } from "@/types";
import { categoryDotClass } from "@/lib/categories";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { editWish, WishListItem } from "@/app/actions/wishes.actions";
import { deleteUploadedImage } from "@/app/actions/image.actions";
import { useRouter } from "next/navigation";

export function EditWishForm({
  initialData,
  categories,
}: {
  initialData: WishListItem;
  categories: WishCategory[];
}) {
  const router = useRouter();

  const [form, setForm] = React.useState({
    wishlistId: initialData.id,
    title: initialData.title,
    description: initialData.description,
    price: initialData.price,
    image: initialData.image,
    productUrl: initialData.productUrl,
  });

  const [imageUrl, setImageUrl] = React.useState("");
  const [isUploading, setIsUploading] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const [selectedCategoryIds, setSelectedCategoryIds] = React.useState<
    string[]
  >(initialData.categories.map((category) => category.id));

  const cancelHandler = async () => {
    // Clean up uploaded image only if form was NOT submitted (i.e., user cancelled)
    if (imageUrl && !isUploading) {
      await deleteUploadedImage(imageUrl).catch(() => {
        // Best-effort: don't block form closure if cleanup fails
      });
    }

    router.back();
  };

  const handleImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        setUploadError(errorData.error || "Failed to upload image");
        setIsUploading(false);
        return;
      }

      const data = await response.json();
      setImageUrl(data.url);
      setIsUploading(false);
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : "Failed to upload image",
      );
      setIsUploading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Prevent submission if upload is still in progress
    if (isUploading) {
      setUploadError("Please wait for the image to upload first");
      return;
    }

    if (!imageUrl && !form.image) {
      setUploadError("Image is required");
      return;
    }

    const updatedForm = {
      ...form,
      image: imageUrl || form.image,
    };

    setIsUploading(true);

    try {
      await editWish(form.wishlistId, {
        title: updatedForm.title,
        description: updatedForm.description,
        price: updatedForm.price,
        categoryIds: selectedCategoryIds,
        image: updatedForm.image,
        productUrl: updatedForm.productUrl,
        status: initialData?.status ?? "active",
      });
    } catch (error) {
      setUploadError(
        error instanceof Error
          ? error.message
          : "Failed to edit wish with id: " + form.wishlistId,
      );
    } finally {
      setIsUploading(false);
      router.back();
    }
  };

  const handleCategoryToggle = (categoryId: string) => {
    setSelectedCategoryIds((current) =>
      current.includes(categoryId)
        ? current.filter((value) => value !== categoryId)
        : [...current, categoryId],
    );
  };

  return (
    <div className="flex items-end justify-center p-0 sm:items-center sm:p-5">
      <form
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t bg-white p-6 shadow-2xl dark:bg-[#211f1c] sm:rounded sm:p-8"
        onSubmit={async (event: React.FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          await handleSubmit(event);
        }}
      >
        <div className="flex items-start justify-between gap-5">
          <div>
            <p className="text-sm font-medium text-stone-500">
              Edit wishlist item
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight">
              Edit wish
            </h2>
          </div>
        </div>
        <div className="mt-7 space-y-5">
          <div className="mb-3">
            <label className="block text-sm font-medium">Title</label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="What would you like?"
              required
            />
          </div>
          <div className="grid gap-2">
            <div>
              <label className="block text-sm font-medium">Price</label>
              <Input
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="$0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Product link</label>
              <Input
                type="url"
                value={form.productUrl}
                onChange={(e) =>
                  setForm({ ...form, productUrl: e.target.value })
                }
                placeholder="https://example.com/product"
              />
            </div>
            <label className="block text-sm font-medium">
              Photo
              <input
                className="mt-2 block w-full text-sm text-stone-500 file:mr-3 file:rounded file:border-0 file:bg-stone-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-stone-700 hover:file:bg-stone-200 dark:file:bg-stone-800 dark:file:text-stone-200"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />
            </label>
          </div>
        </div>
        {isUploading && (
          <div className="h-28 rounded bg-stone-100 flex items-center justify-center text-stone-500 dark:bg-stone-800 dark:text-stone-300">
            Uploading...
          </div>
        )}
        {uploadError && (
          <div className="mt-2 h-28 rounded bg-red-100 p-4 text-red-700 text-sm">
            {uploadError}
          </div>
        )}
        {imageUrl && !isUploading && (
          <div
            className="h-28 rounded bg-cover bg-center"
            style={{ backgroundImage: `url(${imageUrl})` }}
          />
        )}
        {form.image && !isUploading && !imageUrl && (
          <div
            className="h-28 rounded bg-cover bg-center"
            style={{ backgroundImage: `url(${form.image})` }}
          />
        )}
        <label className="block text-sm font-medium">
          Description
          <textarea
            className="mt-2 min-h-24 w-full resize-y rounded border border-stone-200 bg-white px-3 py-2.5 text-base outline-none focus:border-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:focus:border-amber-100"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="A few helpful details…"
          />
        </label>
        <fieldset>
          <legend className="text-sm font-medium">
            Categories{" "}
            <span className="font-normal text-stone-500">
              (optional, choose several)
            </span>
          </legend>
          {categories.length === 0 ? (
            <p className="mt-2 text-sm text-stone-500">
              No categories yet.{" "}
              <a className="underline" href="/categories">
                Create one
              </a>
              .
            </p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              {categories.map((category) => {
                const isSelected = selectedCategoryIds.includes(category.id);
                return (
                  <button
                    key={category.id}
                    className={
                      isSelected
                        ? "inline-flex items-center gap-2 rounded border px-3 py-1.5 text-sm transition border-stone-900 bg-stone-900 text-white dark:border-amber-100 dark:bg-amber-100 dark:text-stone-950"
                        : "inline-flex items-center gap-2 rounded border px-3 py-1.5 text-sm transition border-stone-200 hover:border-stone-400 dark:border-stone-700"
                    }
                    type="button"
                    onClick={() => handleCategoryToggle(category.id)}
                  >
                    <span
                      className={`size-2 rounded-full ${categoryDotClass[category.color]}`}
                    />
                    {category.name}
                  </button>
                );
              })}
            </div>
          )}
        </fieldset>

        <div className="mt-8 flex justify-end gap-3">
          <Button type="button" onClick={() => cancelHandler()}>
            Cancel
          </Button>
          <Button type="submit" disabled={isUploading}>
            Save wish
          </Button>
        </div>
      </form>
    </div>
  );
}
