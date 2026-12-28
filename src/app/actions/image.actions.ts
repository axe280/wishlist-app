"use server";

import { del } from "@vercel/blob";

export async function deleteUploadedImage(url: string) {
  try {
    await del(url);

    return { success: true };
  } catch (error) {
    console.error("Blob deletion failed:", error);

    return { success: false };
  }
}