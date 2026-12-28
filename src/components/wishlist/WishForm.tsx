"use client";

import * as React from "react";
import { Category } from "@/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { deleteUploadedImage } from "@/app/actions/image.actions";

interface WishFormProps {
  onToggle: (form: boolean) => void;
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    description: string;
    price: string;
    categories: Category[];
    image: string;
  }) => void;
  onImageUpload?: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export function WishForm({
  onToggle,
  onClose,
  onSubmit,
  onImageUpload,
}: WishFormProps) {
  const categories: Category[] = ["Me", "Children", "Wife"];
  const [form, setForm] = React.useState({
    title: "",
    description: "",
    price: "",
    categories: [] as Category[],
    image: "",
  });
  const [imageUrl, setImageUrl] = React.useState("");
  const [isUploading, setIsUploading] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);

  const handleClose = async () => {
    // Clean up uploaded image only if form was NOT submitted (i.e., user cancelled)
    if (imageUrl && !isUploading) {
      await deleteUploadedImage(imageUrl).catch(() => {
        // Best-effort: don't block form closure if cleanup fails
      });
    }
    onClose();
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

    if (!imageUrl) {
      setUploadError("Image is required");
      return;
    }

    const updatedForm = { ...form, image: imageUrl };
    setForm(updatedForm);
    await onSubmit(updatedForm);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-stone-950/40 p-0 backdrop-blur-sm sm:items-center sm:p-5">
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
              New wishlist item
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight">
              Add a wish
            </h2>
          </div>
          <button
            type="button"
            className="grid size-9 place-items-center rounded text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
            onClick={handleClose}
            aria-label="Close form"
          >
            ×
          </button>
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
          <label className="block text-sm font-medium">
            Description
            <textarea
              className="mt-2 min-h-24 w-full resize-y rounded border border-stone-200 bg-white px-3 py-2.5 text-base outline-none focus:border-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:focus:border-amber-100"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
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
            <div className="mt-2 flex flex-wrap gap-2">
              {categories.map((category) => {
                const isSelected = form.categories.includes(category);
                return (
                  <button
                    key={category}
                    className={
                      isSelected
                        ? "rounded border px-3 py-1.5 text-sm transition border-stone-900 bg-stone-900 text-white dark:border-amber-100 dark:bg-amber-100 dark:text-stone-950"
                        : "rounded border px-3 py-1.5 text-sm transition border-stone-200 hover:border-stone-400 dark:border-stone-700"
                    }
                    type="button"
                    onClick={() =>
                      setForm((current) => ({
                        ...current,
                        categories: current.categories.includes(category)
                          ? current.categories.filter(
                              (value) => value !== category,
                            )
                          : [...current.categories, category],
                      }))
                    }
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>
        <div className="mt-8 flex justify-end gap-3">
          <button
            className="rounded px-4 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
            type="button"
            onClick={handleClose}
          >
            Cancel
          </button>
          <button
            className="rounded bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white dark:bg-amber-100 dark:text-stone-950"
            type="submit"
            disabled={isUploading}
          >
            Save wish
          </button>
        </div>
      </form>
    </div>
  );
}
