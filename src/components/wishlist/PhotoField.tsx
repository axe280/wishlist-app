"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024;

type PhotoMode = "link" | "upload";

interface PhotoFieldProps {
  id: string;
  value: string;
  onChange: (url: string) => void;
  onUploadSuccess: (url: string) => void;
  onUploadingChange: (uploading: boolean) => void;
  disabled?: boolean;
}

function isPreviewableUrl(url: string) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function PhotoField({
  id,
  value,
  onChange,
  onUploadSuccess,
  onUploadingChange,
  disabled = false,
}: PhotoFieldProps) {
  const [mode, setMode] = React.useState<PhotoMode>("link");
  const [isUploading, setIsUploading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [failedPreviewUrl, setFailedPreviewUrl] = React.useState<string | null>(
    null,
  );
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const previewFailed = failedPreviewUrl === value;

  const setUploading = (uploading: boolean) => {
    setIsUploading(uploading);
    onUploadingChange(uploading);
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const input = event.currentTarget;
    const file = input.files?.[0];

    if (!file) return;

    setError(null);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Please choose a JPEG, PNG or WebP image.");
      input.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Maximum file size is 5 MB.");
      input.value = "";
      return;
    }

    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data: { url?: string; error?: string } = await response
        .json()
        .catch(() => ({}));

      if (!response.ok || !data.url) {
        setError(data.error || "Failed to upload image.");
        return;
      }

      onUploadSuccess(data.url);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Failed to upload image.",
      );
    } finally {
      setUploading(false);
      input.value = "";
    }
  };

  const handleRemove = () => {
    setError(null);
    onChange("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const showPreview =
    Boolean(value) && isPreviewableUrl(value) && !isUploading;
  const isDisabled = disabled || isUploading;

  return (
    <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4 dark:border-stone-800 dark:bg-stone-900/40">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium">
            Photo{" "}
            <span className="font-normal text-stone-500 dark:text-stone-400">
              (optional)
            </span>
          </p>
          <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
            Paste an image link or upload a photo.
          </p>
        </div>
        <div
          className="inline-flex rounded-lg border border-stone-200 bg-stone-100 p-0.5 dark:border-stone-700 dark:bg-stone-900"
          role="group"
          aria-label="Photo source"
        >
          {(["link", "upload"] as const).map((option) => {
            const isActive = mode === option;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  setMode(option);
                  setError(null);
                }}
                className={cn(
                  "cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400",
                  isActive
                    ? "bg-white text-stone-900 shadow-sm dark:bg-[#211f1c] dark:text-amber-100"
                    : "text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100",
                )}
              >
                {option === "link" ? "Photo link" : "Upload"}
              </button>
            );
          })}
        </div>
      </div>

      {mode === "link" ? (
        <div className="mt-3">
          <Input
            id={id}
            type="url"
            inputMode="url"
            aria-label="Photo link"
            value={value}
            onChange={(event) => {
              setError(null);
              onChange(event.target.value);
            }}
            placeholder="https://example.com/photo.jpg"
            disabled={disabled}
          />
          <p className="mt-1.5 text-xs text-stone-500 dark:text-stone-400">
            Use a direct link to an image (JPG, PNG or WebP).
          </p>
        </div>
      ) : (
        <div className="mt-3">
          <input
            ref={fileInputRef}
            id={id}
            type="file"
            accept={ALLOWED_TYPES.join(",")}
            className="sr-only"
            onChange={handleFileChange}
            disabled={isDisabled}
          />
          <label
            htmlFor={id}
            className={cn(
              "flex items-center justify-center gap-2 rounded-lg border border-dashed px-4 py-4 text-sm font-medium transition-colors",
              isDisabled
                ? "cursor-not-allowed border-stone-200 bg-stone-100 text-stone-400 dark:border-stone-800 dark:bg-stone-900/50 dark:text-stone-500"
                : "cursor-pointer border-stone-300 bg-white text-stone-700 hover:border-stone-500 hover:bg-stone-50 dark:border-stone-700 dark:bg-[#1d1b19] dark:text-stone-200 dark:hover:border-stone-500 dark:hover:bg-stone-800/60",
            )}
          >
            {isUploading
              ? "Uploading photo..."
              : value
                ? "Replace photo"
                : "Choose image"}
          </label>
          <p className="mt-1.5 text-xs text-stone-500 dark:text-stone-400">
            JPEG, PNG or WebP — up to 5 MB.
          </p>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
        >
          {error}
        </p>
      )}

      {showPreview && (
        <div className="relative mt-3 overflow-hidden rounded-lg border border-stone-200 bg-stone-100 dark:border-stone-700 dark:bg-stone-900">
          {previewFailed ? (
            <div className="flex aspect-[4/3] items-center justify-center px-4 text-center text-xs text-stone-500 dark:text-stone-400">
              Couldn&apos;t load this image preview. Check that the link points
              directly to an image.
            </div>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt="Photo preview"
              className="aspect-[4/3] w-full object-contain"
              onError={() => setFailedPreviewUrl(value)}
            />
          )}
          <button
            type="button"
            onClick={handleRemove}
            disabled={disabled}
            className="absolute right-2 top-2 cursor-pointer rounded-full border border-stone-200 bg-white/95 px-3 py-1 text-xs font-semibold text-stone-700 shadow-sm transition-colors hover:bg-white hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-700 dark:bg-stone-900/95 dark:text-stone-200 dark:hover:bg-stone-900 dark:hover:text-red-300"
          >
            Remove photo
          </button>
        </div>
      )}
    </div>
  );
}
