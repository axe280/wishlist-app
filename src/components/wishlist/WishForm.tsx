"use client";

import * as React from "react";
import type { CategoryItem } from "@/app/actions/categories.actions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PhotoField } from "@/components/wishlist/PhotoField";
import { CategoryPicker } from "@/components/wishlist/CategoryPicker";
import { XIcon } from "@/components/ui/icons";
import { addWish } from "@/app/actions/wishes.actions";
import { deleteUploadedImage } from "@/app/actions/image.actions";
import { useRouter } from "next/navigation";

const textareaClass =
  "mt-1.5 min-h-24 w-full resize-y rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-900 shadow-sm transition-colors placeholder:text-stone-400 focus-visible:border-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/10 dark:border-stone-700 dark:bg-[#1d1b19] dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus-visible:border-amber-100 dark:focus-visible:ring-amber-100/20";

export function WishForm({ categories }: { categories: CategoryItem[] }) {
  const router = useRouter();

  const [form, setForm] = React.useState({
    title: "",
    description: "",
    price: "",
    productUrl: "",
  });
  const [imageUrl, setImageUrl] = React.useState("");
  const [isUploading, setIsUploading] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [selectedCategoryIds, setSelectedCategoryIds] = React.useState<
    string[]
  >([]);
  const [photoFieldKey, setPhotoFieldKey] = React.useState(0);
  const uploadedUrlRef = React.useRef<string | null>(null);

  const resetForm = React.useCallback(() => {
    setForm({ title: "", description: "", price: "", productUrl: "" });
    setImageUrl("");
    setSelectedCategoryIds([]);
    setError(null);
    setPhotoFieldKey((key) => key + 1);
  }, []);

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
    resetForm();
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
      await addWish({
        title: form.title.trim(),
        description: form.description.trim(),
        price: form.price.trim(),
        categoryIds: selectedCategoryIds,
        image: trimmedImage,
        productUrl: form.productUrl.trim(),
        status: "active",
      });

      // The uploaded photo is now saved with the wish; keep it.
      uploadedUrlRef.current = null;
      // Clear state so the cached page shows an empty form next time.
      resetForm();
      router.back();
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Failed to add wish",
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
              New wishlist item
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight">
              Add a wish
            </h2>
            <p className="mt-1.5 text-sm text-stone-500 dark:text-stone-400">
              Only the title is required — add details whenever you like.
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
            key={photoFieldKey}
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
            <CategoryPicker
              categories={categories}
              selectedCategoryIds={selectedCategoryIds}
              onToggle={handleCategoryToggle}
            />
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
            {isSubmitting ? "Saving..." : "Save wish"}
          </Button>
        </div>
      </form>
    </div>
  );
}
