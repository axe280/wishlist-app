"use server";

import { db } from "@/db/index";
import * as schema from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export type Wish = {
  id: string;
  title: string;
  description: string;
  price: string;
  categories: string[];
  image: string;
  purchased: boolean;
  status: "active" | "purchased" | "archived";
  wishlistId: string;
};

export async function addWish(
  data: {
    wishlistId: string;
    title: string;
    description: string;
    price: string;
    categories: string[];
    image: string;
    status?: "active" | "purchased" | "archived";
  },
  wishlistId: string
) {
  // Use a simple ID generation - in production, use proper UUID
  const wishId = Math.random().toString(36).substring(2, 15);

  await db.insert(schema.wishes).values({
    id: wishId,
    wishlistId,
    title: data.title,
    description: data.description,
    priceAmount: data.price ? parseInt(data.price.replace(/[^0-9]/g, "")) || 0 : 0,
    currency: data.price?.includes("€") || data.price?.includes("$") || data.price?.includes("£")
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
  }
) {
  const priceAmount = data.price ? parseInt(data.price.replace(/[^0-9]/g, "")) || 0 : 0;

  await db
    .update(schema.wishes)
    .set({
      title: data.title,
      description: data.description,
      priceAmount,
      currency: data.price?.includes("€") || data.price?.includes("$") || data.price?.includes("£")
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