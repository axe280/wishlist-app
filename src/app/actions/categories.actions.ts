"use server";

import { db } from "@/db/index";
import * as schema from "@/db/schema";
import { and, asc, eq, or } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { connection } from "next/server";
import { normalizeCategoryColor } from "@/lib/categories";
import type { CategoryColor, WishCategory } from "@/types";

export type CategoryItem = WishCategory & {
  wishlistId: string;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  isOwner: boolean;
};

type CategoryResult =
  | { success: true }
  | { success: false; error: string };

async function requireUser() {
  await connection();

  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  return session.user.id;
}

async function getUserWishlist(userId: string) {
  return db.query.wishlists.findFirst({
    where: (wishlists, { eq }) => eq(wishlists.ownerId, userId),
  });
}

type ValidationResult =
  | { ok: true; name: string; color: CategoryColor }
  | { ok: false; error: string };

function validateInput(name: string, color: string): ValidationResult {
  const trimmedName = name.trim();

  if (!trimmedName) {
    return { ok: false, error: "Category name is required" };
  }

  if (trimmedName.length > 80) {
    return { ok: false, error: "Category name must be 80 characters or less" };
  }

  const normalizedColor = normalizeCategoryColor(color);

  if (!normalizedColor) {
    return { ok: false, error: "Invalid category color" };
  }

  return { ok: true, name: trimmedName, color: normalizedColor };
}

// All categories visible to the user: their own plus shared wishlists.
export async function getCategories(): Promise<CategoryItem[]> {
  const userId = await requireUser();

  const rows = await db
    .select({
      id: schema.categories.id,
      name: schema.categories.name,
      color: schema.categories.color,
      wishlistId: schema.categories.wishlistId,
      ownerId: schema.wishlists.ownerId,
      ownerName: schema.users.name,
      ownerEmail: schema.users.email,
    })
    .from(schema.categories)
    .innerJoin(
      schema.wishlists,
      eq(schema.categories.wishlistId, schema.wishlists.id),
    )
    .innerJoin(schema.users, eq(schema.wishlists.ownerId, schema.users.id))
    .leftJoin(
      schema.wishlistMembers,
      and(
        eq(schema.wishlistMembers.wishlistId, schema.wishlists.id),
        eq(schema.wishlistMembers.userId, userId),
      ),
    )
    .where(
      or(
        eq(schema.wishlists.ownerId, userId),
        eq(schema.wishlistMembers.userId, userId),
      ),
    )
    .orderBy(asc(schema.categories.name));

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    color: row.color,
    wishlistId: row.wishlistId,
    ownerId: row.ownerId,
    ownerName: row.ownerName ?? "",
    ownerEmail: row.ownerEmail,
    isOwner: row.ownerId === userId,
  }));
}

// Only the user's own categories, for assigning to their wishes.
export async function getMyCategories(): Promise<WishCategory[]> {
  const userId = await requireUser();

  const wishlist = await getUserWishlist(userId);

  if (!wishlist) {
    return [];
  }

  const rows = await db
    .select({
      id: schema.categories.id,
      name: schema.categories.name,
      color: schema.categories.color,
    })
    .from(schema.categories)
    .where(eq(schema.categories.wishlistId, wishlist.id))
    .orderBy(asc(schema.categories.name));

  return rows;
}

export async function createCategory(input: {
  name: string;
  color: string;
}): Promise<CategoryResult> {
  const userId = await requireUser();
  const validated = validateInput(input.name, input.color);

  if (!validated.ok) {
    return { success: false, error: validated.error };
  }

  // Ensure the user has a wishlist before creating categories.
  let wishlist = await getUserWishlist(userId);

  if (!wishlist) {
    const [created] = await db
      .insert(schema.wishlists)
      .values({ ownerId: userId, name: "My wishlist" })
      .onConflictDoNothing({ target: schema.wishlists.ownerId })
      .returning();

    wishlist = created ?? (await getUserWishlist(userId)) ?? undefined;
  }

  if (!wishlist) {
    return { success: false, error: "Could not find your wishlist" };
  }

  const existing = await db.query.categories.findFirst({
    where: (categories, { and, eq, ilike }) =>
      and(
        eq(categories.wishlistId, wishlist.id),
        ilike(categories.name, validated.name),
      ),
  });

  if (existing) {
    return { success: false, error: "You already have a category with that name" };
  }

  await db.insert(schema.categories).values({
    wishlistId: wishlist.id,
    name: validated.name,
    color: validated.color,
  });

  revalidatePath("/");
  revalidatePath("/categories");

  return { success: true };
}

export async function updateCategory(
  categoryId: string,
  input: { name: string; color: string },
): Promise<CategoryResult> {
  const userId = await requireUser();
  const validated = validateInput(input.name, input.color);

  if (!validated.ok) {
    return { success: false, error: validated.error };
  }

  const wishlist = await getUserWishlist(userId);

  if (!wishlist) {
    return { success: false, error: "Category not found" };
  }

  const category = await db.query.categories.findFirst({
    where: (categories, { and, eq }) =>
      and(
        eq(categories.id, categoryId),
        eq(categories.wishlistId, wishlist.id),
      ),
  });

  if (!category) {
    return { success: false, error: "Category not found" };
  }

  const duplicate = await db.query.categories.findFirst({
    where: (categories, { and, eq, ilike, ne }) =>
      and(
        eq(categories.wishlistId, wishlist.id),
        ilike(categories.name, validated.name),
        ne(categories.id, categoryId),
      ),
  });

  if (duplicate) {
    return { success: false, error: "You already have a category with that name" };
  }

  await db
    .update(schema.categories)
    .set({
      name: validated.name,
      color: validated.color,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(schema.categories.id, categoryId),
        eq(schema.categories.wishlistId, wishlist.id),
      ),
    );

  revalidatePath("/");
  revalidatePath("/categories");

  return { success: true };
}

export async function deleteCategory(
  categoryId: string,
): Promise<CategoryResult> {
  const userId = await requireUser();
  const wishlist = await getUserWishlist(userId);

  if (!wishlist) {
    return { success: false, error: "Category not found" };
  }

  const deleted = await db
    .delete(schema.categories)
    .where(
      and(
        eq(schema.categories.id, categoryId),
        eq(schema.categories.wishlistId, wishlist.id),
      ),
    )
    .returning({ id: schema.categories.id });

  if (deleted.length === 0) {
    return { success: false, error: "Category not found" };
  }

  revalidatePath("/");
  revalidatePath("/categories");

  return { success: true };
}
