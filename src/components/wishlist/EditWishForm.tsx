"use client";

import * as React from "react";
import type { WishCategory } from "@/types";
import { categoryColorStyle } from "@/lib/categories";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PhotoField } from "@/components/wishlist/PhotoField";
import { XIcon } from "@/components/ui/icons";
import { editWish, type WishListItem } from "@/app/actions/wishes.actions";
import { deleteUploadedImage } from "@/app/actions/image.actions";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const textareaClass =
  "mt-1.5 min-h-24 w-full resize-y rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-900 shadow-sm transition-colors placeholder:text-stone-400 focus-visible:border-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/10 dark:border-stone-700 dark:bg-[#1d1b19] dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus-visible:border-amber-100 dark:focus-visible:ring-amber-100/20";

export function EditWishForm({
  initialData,
  categories,
}: {
  initialData: WishListItem;
  categories: WishCategory[];
}) {
  const router = useRouter();

  const [form, setForm] = React.useState({
    title: initialData.title,
    description: initialData.description,
    price: initialData.price,
    productUrl: initialData.productUrl,
  });
  const [imageUrl, setImageUrl] = React.useState(initialData.image);
  const [isUploading, setIsUploading] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [selectedCategoryIds, setSelectedCategoryIds] = React.useState<
    string[]
  >(initialData.categories.map((category) => category.id));
  const uploadedUrlRef = React.useRef<string | null>(null);

  const cleanupPendingUpload = React.useCallback(() => {
    const pending = uploadedUrlRef.current;

    if (!pending) return;

    uploadedUrlRef.current = null;
    void deleteUploadedImage(pending).catch(() => {
      // Best-effort: don't block navigation if cleanup fails.
    });
  }, []);

  React.useEffect(() => cleanupPendingUpload, [cleanupPendingUpload]);

  const cancelHandler = () => {
    cleanupPendingUpload();
    router.back();
  };

  const handlePhotoChange = (url: string) => {
    const pending = uploadedUrlRef.current;

    if (pending && pending !== url) {
      uploadedUrlRef.current = null;
      void deleteUploadedImage(pending).catch(() => {});
    }

    setImageUrl(url);
    setError(null);
  };

  const handlePhotoUploaded = (url: string) => {
    const pending = uploadedUrlRef.current;

    if (pending && pending !== url) {
      void deleteUploadedImage(pending).catch(() => {});
    }

    uploadedUrlRef.current = url;
    setImageUrl(url);
    setError(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting) return;

    if (isUploading) {
      setError("Please wait for the photo to finish uploading first.");
      return;
    }

    setError(null);

    const trimmedImage = imageUrl.trim();

    if (trimmedImage) {
      try {
        const parsed = new URL(trimmedImage);

        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          throw new Error();
        }
      } catch {
        setError("Photo link must be a valid http:// or https:// URL.");
        return;
      }
    }

    setIsSubmitting(true);

    try {
      await editWish(initialData.id, {
        title: form.title.trim(),
        description: form.description.trim(),
        price: form.price.trim(),
        categoryIds: selectedCategoryIds,
        image: trimmedImage,
        productUrl: form.productUrl.trim(),
        status: initialData.status,
      });

      // The uploaded photo is now saved with the wish; keep it.
      uploadedUrlRef.current = null;
      router.back();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Failed to save changes to this wish.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCategoryToggle = (categoryId: string) => {
    setSelectedCategoryIds((current) =>
      current.includes(categoryId)
        ? current.filter((value) => value !== categoryId)
        : [...current, categoryId],
    );
  };

  const isBusy = isUploading || isSubmitting;

  return (
    <div className="flex items-start justify-center p-0 sm:items-center sm:p-5">
      <form
        className="w-full max-w-2xl rounded-2xl border border-stone-200 bg-white p-5 shadow-xl sm:p-8 dark:border-stone-800 dark:bg-[#211f1c]"
        onSubmit={handleSubmit}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
              Edit wishlist item
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight">
              Edit wish
            </h2>
            <p className="mt-1.5 text-sm text-stone-500 dark:text-stone-400">
              Update the details — the photo is optional.
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={cancelHandler}
            disabled={isBusy}
            aria-label="Close form"
            className="-mr-2 -mt-2 shrink-0 rounded-full"
          >
            <XIcon className="size-4" />
          </Button>
        </div>

        <div className="mt-7 space-y-5">
          <div>
            <label
              htmlFor="wish-title"
              className="block text-sm font-medium"
            >
              Title <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <Input
              id="wish-title"
              className="mt-1.5"
              value={form.title}
              onChange={(event) => {
                setError(null);
                setForm({ ...form, title: event.target.value });
              }}
              placeholder="What would you like?"
              maxLength={200}
              required
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="wish-price"
                className="block text-sm font-medium"
              >
                Price
              </label>
              <Input
                id="wish-price"
                className="mt-1.5"
                value={form.price}
                onChange={(event) =>
                  setForm({ ...form, price: event.target.value })
                }
                placeholder="e.g. €49.99"
              />
            </div>
            <div>
              <label
                htmlFor="wish-product-link"
                className="block text-sm font-medium"
              >
                Product link
              </label>
              <Input
                id="wish-product-link"
                className="mt-1.5"
                type="url"
                value={form.productUrl}
                onChange={(event) =>
                  setForm({ ...form, productUrl: event.target.value })
                }
                placeholder="https://example.com/product"
              />
            </div>
          </div>

          <PhotoField
            id="wish-photo"
            value={imageUrl}
            onChange={handlePhotoChange}
            onUploadSuccess={handlePhotoUploaded}
            onUploadingChange={setIsUploading}
            disabled={isSubmitting}
          />

          <div>
            <label
              htmlFor="wish-description"
              className="block text-sm font-medium"
            >
              Description
            </label>
            <textarea
              id="wish-description"
              className={textareaClass}
              value={form.description}
              onChange={(event) =>
                setForm({ ...form, description: event.target.value })
              }
              placeholder="A few helpful details…"
            />
          </div>

          <fieldset>
            <legend className="text-sm font-medium">
              Categories{" "}
              <span className="font-normal text-stone-500 dark:text-stone-400">
                (optional, choose several)
              </span>
            </legend>
            {categories.length === 0 ? (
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
            ) : (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {categories.map((category) => {
                  const isSelected = selectedCategoryIds.includes(category.id);

                  return (
                    <button
                      key={category.id}
                      type="button"
                      aria-pressed={isSelected}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400",
                        isSelected
                          ? "border-stone-900 bg-stone-900 text-white shadow-sm dark:border-amber-100 dark:bg-amber-100 dark:text-stone-950"
                          : "border-stone-200 bg-white text-stone-700 hover:border-stone-400 hover:bg-stone-50 dark:border-stone-700 dark:bg-transparent dark:text-stone-200 dark:hover:border-stone-500 dark:hover:bg-stone-800/60",
                      )}
                      onClick={() => handleCategoryToggle(category.id)}
                    >
                      <span
                        className="category-dot size-2 rounded-full"
                        style={categoryColorStyle(category.color)}
                      />
                      {category.name}
                    </button>
                  );
                })}
              </div>
            )}
          </fieldset>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
          >
            {error}
          </div>
        )}

        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-stone-200 pt-5 dark:border-stone-800 sm:flex-row sm:items-center sm:justify-end">
          <Button
            type="button"
            variant="outline"
            className="w-full sm:w-auto"
            onClick={cancelHandler}
            disabled={isBusy}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="w-full sm:w-auto sm:min-w-32"
            disabled={isBusy}
          >
            {isSubmitting ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}
