"use server";

import { db } from "@/db/index";
import * as schema from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { Category } from "@/types";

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
    productUrl: data.image,
    status: data.status || "active",
  });

  revalidatePath("/wishes");
  return { success: true, wishId };
}

export async function deleteWish(wishId: string) {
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
    image: wish.productUrl,
    purchased: wish.status === "purchased",
    status: wish.status,
  })) as WishListItem[];
}

export async function getOrCreateDefaultUser() {
  const email = "default@example.com";

  const existing = await db.query.users.findFirst({
    where: (users, { eq }) => eq(users.email, email),
  });

  if (existing) return existing.id;

  const [user] = await db
    .insert(schema.users)
    .values({
      email,
      name: "Default User",
    })
    .returning();

  return user.id;
}

export async function getOrCreateDefaultWishlist() {
  const userId = await getOrCreateDefaultUser();

  const existing = await db.query.wishlists.findFirst({
    where: (wishlists, { eq }) => eq(wishlists.ownerId, userId),
  });

  if (existing) return existing.id;

  const [wishlist] = await db
    .insert(schema.wishlists)
    .values({
      ownerId: userId,
      name: "My Wishlist",
    })
    .returning();

  return wishlist.id;
}
