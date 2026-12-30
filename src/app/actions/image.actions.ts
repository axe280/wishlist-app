"use server";

import { del } from "@vercel/blob";

function isDeleteableBlobUrl(url: string) {
  try {
    const parsed = new URL(url);

    return (
      parsed.protocol === "https:" &&
      (parsed.hostname.endsWith(".public.blob.vercel-storage.com") ||
        parsed.hostname.endsWith(".blob.vercel-storage.com"))
    );
  } catch {
    return false;
  }
}

export async function deleteUploadedImage(url: string) {
  // Never try to delete external photo links.
  if (!isDeleteableBlobUrl(url)) {
    return { success: true };
  }

  try {
    await del(url);

    return { success: true };
  } catch (error) {
    console.error("Blob deletion failed:", error);

    return { success: false };
  }
}
