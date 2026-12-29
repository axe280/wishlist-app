"use server";

import { db } from "@/db/index";
import * as schema from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { Category } from "@/types";
import { del } from "@vercel/blob";

export type WishListItem = {
  id: string;
  title: string;
  description: string;
  price: string;
  categories: Category[];
  image: string;
  purchased: boolean;
  status: "active" | "purchased" | "archived";
};

export async function addWish(data: {
  wishlistId: string;
  title: string;
  description: string;
  price: string;
  categories: string[];
  image: string;
  status?: "active" | "purchased" | "archived";
}) {
  // Validate image URL format only if provided (image_url is nullable)
  if (data.image) {
    try {
      new URL(data.image);
    } catch {
      throw new Error("Invalid image URL provided");
    }
  }

  const wishId = crypto.randomUUID();

  await db.insert(schema.wishes).values({
    id: wishId,
    wishlistId: data.wishlistId,
    title: data.title,
    description: data.description,
    priceAmount: data.price
      ? parseInt(data.price.replace(/[^0-9]/g, "")) || 0
      : 0,
    currency:
      data.price?.includes("€") ||
      data.price?.includes("$") ||
      data.price?.includes("£")
        ? data.price.replace(/[^A-Z]/g, "").toUpperCase() || "EUR"
        : "EUR",
    imageUrl: data.image,
    productUrl: data.image,
    status: data.status || "active",
  });

  revalidatePath("/wishes");
  return { success: true, wishId };
}

export async function deleteWish(wishId: string) {
  // First, get the wish to find its image URL before deleting the wish
  const wish = await db.query.wishes.findFirst({
    where: (wishes, { eq }) => eq(wishes.id, wishId),
  });

  // Delete the image from Vercel Blob if it exists (best-effort)
  // We do this after confirming the wish deletion can proceed,
  // but since db.delete runs first, we do our best with the URL we have
  if (wish?.imageUrl) {
    try {
      // Extract the path from the URL
      // Vercel Blob URL format: https://<name>.vercel-storage.com/<path>
      // Our filenames are: <userId>/<timestamp>-<originalName>
      const url = new URL(wish.imageUrl, "https://");
      const pathName = url.pathname; // e.g., "/userId/timestamp-filename.jpg"
      const blobPath = pathName.startsWith("/") ? pathName.slice(1) : pathName;

      // Best-effort deletion - try to delete the blob
      // If the path doesn't match our format, the delete will fail gracefully
      try {
        await del(blobPath, {
          token: process.env.BLOB_READ_WRITE_TOKEN!,
        });
      } catch (deleteError) {
        // Best-effort: log but don't block wish deletion
        console.error("Failed to delete blob image:", deleteError);
      }
    } catch (error) {
      // Best-effort: don't block wish deletion if blob operations fail
      console.error("Error during image blob deletion:", error);
    }
  }

  await db.delete(schema.wishes).where(eq(schema.wishes.id, wishId));

  revalidatePath("/wishes");
  return { success: true };
}

export async function editWish(
  wishId: string,
  data: {
    title: string;
    description: string;
    price: string;
    categories: string[];
    image: string;
    status: "active" | "purchased" | "archived";
  },
) {
  // Validate image URL format only if provided (image_url is nullable)
  if (data.image) {
    try {
      new URL(data.image);
    } catch {
      throw new Error("Invalid image URL provided");
    }
  }

  const priceAmount = data.price
    ? parseInt(data.price.replace(/[^0-9]/g, "")) || 0
    : 0;

  await db
    .update(schema.wishes)
    .set({
      title: data.title,
      description: data.description,
      priceAmount,
      currency:
        data.price?.includes("€") ||
        data.price?.includes("$") ||
        data.price?.includes("£")
          ? data.price.replace(/[^A-Z]/g, "").toUpperCase() || "EUR"
          : "EUR",
      imageUrl: data.image,
      productUrl: data.image,
      status: data.status,
      updatedAt: new Date(),
    })
    .where(eq(schema.wishes.id, wishId));

  revalidatePath("/wishes");
  return { success: true };
}

export async function getOrCreateWishlist(userId: string) {
  const existing = await db.query.wishlists.findFirst({
    where: (wishlists, { eq }) => eq(wishlists.ownerId, userId),
  });

  if (existing) {
    return existing.id;
  }

  const [wishlist] = await db
    .insert(schema.wishlists)
    .values({
      ownerId: userId,
      name: "My wishlist",
    })
    .returning();

  return wishlist.id;
}

export async function getWishes(): Promise<WishListItem[]> {
  const wishlistId = await getOrCreateDefaultWishlist();

  const dbWishes = await db.query.wishes.findMany({
    where: (wishes, { eq }) => eq(wishes.wishlistId, wishlistId),
    orderBy: (wishes, { desc }) => [desc(wishes.createdAt)],
  });

  return dbWishes.map((wish) => ({
    id: wish.id,
    title: wish.title,
    description: wish.description,
    price: wish.currency
      ? `${wish.currency === "EUR" ? "€" : wish.currency}${
          wish.priceAmount ?? 0
        }`
          .replace(/\b0+$/, "")
          .replace(/^€?/, "") || "0"
      : "0",
    categories: [],
    image: wish.imageUrl,
    purchased: wish.status === "purchased",
    status: wish.status,
  })) as WishListItem[];
}

export async function getWishById(id: string): Promise<WishListItem | null> {
  const wishlistId = await getOrCreateDefaultWishlist();

  const wish = await db.query.wishes.findFirst({
    where: (wishes, { eq, and }) =>
      and(eq(wishes.id, id), eq(wishes.wishlistId, wishlistId)),
  });

  if (!wish) return null;

  return {
    id: wish.id,
    title: wish.title,
    description: wish.description,
    price: wish.currency
      ? `${wish.currency === "EUR" ? "€" : wish.currency}${
          wish.priceAmount ?? 0
        }`
          .replace(/\b0+$/, "")
          .replace(/^€?/, "") || "0"
      : "0",
    categories: [],
    image: wish.imageUrl,
    purchased: wish.status === "purchased",
    status: wish.status,
  } as WishListItem;
}

export async function getOrCreateDefaultUser() {
  const defaultEmail = "default@example.com";

  const existingUser = await db.query.users.findFirst({
    where: (users, { eq }) => eq(users.email, defaultEmail),
  });

  if (existingUser) {
    return existingUser.id;
  }

  const [user] = await db
    .insert(schema.users)
    .values({
      email: defaultEmail,
      name: "Default User",
      image: null,
    })
    .onConflictDoNothing({
      target: schema.users.email,
    })
    .returning();

  // Handle simultaneous requests creating the same user
  if (user) {
    return user.id;
  }

  const createdUser = await db.query.users.findFirst({
    where: (users, { eq }) => eq(users.email, defaultEmail),
  });

  if (!createdUser) {
    throw new Error("Could not create or retrieve default user");
  }

  return createdUser.id;
}

export async function getOrCreateDefaultWishlist() {
  const userId = await getOrCreateDefaultUser();

  const existing = await db.query.wishlists.findFirst({
    where: (wishlists, { eq }) => eq(wishlists.ownerId, userId),
  });

  if (existing) {
    return existing.id;
  }

  const [wishlist] = await db
    .insert(schema.wishlists)
    .values({
      ownerId: userId,
      name: "My Wishlist",
    })
    .onConflictDoNothing({
      target: schema.wishlists.ownerId,
    })
    .returning();

  if (wishlist) {
    return wishlist.id;
  }

  const createdWishlist = await db.query.wishlists.findFirst({
    where: (wishlists, { eq }) => eq(wishlists.ownerId, userId),
  });

  if (!createdWishlist) {
    throw new Error("Could not create or retrieve default wishlist");
  }

  return createdWishlist.id;
}
