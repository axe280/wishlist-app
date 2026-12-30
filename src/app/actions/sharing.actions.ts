"use server";

import { db } from "@/db/index";
import * as schema from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { connection } from "next/server";
import { getOrCreateWishlist } from "./wishes.actions";

export type SharedUser = {
  userId: string;
  name: string;
  email: string;
};

export type WishlistSharing = {
  sharedWith: SharedUser[];
  sharedBy: SharedUser[];
};

async function requireUser() {
  await connection();

  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  return session.user.id;
}

export async function getWishlistSharing(): Promise<WishlistSharing> {
  const userId = await requireUser();

  const ownWishlist = await db.query.wishlists.findFirst({
    where: (wishlists, { eq }) => eq(wishlists.ownerId, userId),
  });

  const sharedWith = ownWishlist
    ? await db
        .select({
          userId: schema.users.id,
          name: schema.users.name,
          email: schema.users.email,
        })
        .from(schema.wishlistMembers)
        .innerJoin(
          schema.users,
          eq(schema.users.id, schema.wishlistMembers.userId),
        )
        .where(eq(schema.wishlistMembers.wishlistId, ownWishlist.id))
    : [];

  const sharedBy = await db
    .select({
      userId: schema.users.id,
      name: schema.users.name,
      email: schema.users.email,
    })
    .from(schema.wishlistMembers)
    .innerJoin(
      schema.wishlists,
      eq(schema.wishlists.id, schema.wishlistMembers.wishlistId),
    )
    .innerJoin(schema.users, eq(schema.users.id, schema.wishlists.ownerId))
    .where(eq(schema.wishlistMembers.userId, userId));

  return {
    sharedWith: sharedWith.map((user) => ({
      userId: user.userId,
      name: user.name ?? "",
      email: user.email,
    })),
    sharedBy: sharedBy.map((user) => ({
      userId: user.userId,
      name: user.name ?? "",
      email: user.email,
    })),
  };
}

export async function shareWishlist(
  email: string,
): Promise<{ success: true } | { success: false; error: string }> {
  const userId = await requireUser();
  const normalizedEmail = email.trim().toLowerCase();

  if (!normalizedEmail || !normalizedEmail.includes("@")) {
    return { success: false, error: "Enter a valid email address" };
  }

  const target = await db.query.users.findFirst({
    where: (users, { ilike }) => ilike(users.email, normalizedEmail),
  });

  if (!target) {
    return {
      success: false,
      error: "No account found for that email. They need to sign in once first.",
    };
  }

  if (target.id === userId) {
    return { success: false, error: "You cannot share your wishlist with yourself" };
  }

  const wishlistId = await getOrCreateWishlist(userId);

  await db
    .insert(schema.wishlistMembers)
    .values({
      wishlistId,
      userId: target.id,
      role: "viewer",
    })
    .onConflictDoNothing();

  revalidatePath("/");

  return { success: true };
}

export async function unshareWishlist(memberUserId: string) {
  const userId = await requireUser();

  const ownWishlist = await db.query.wishlists.findFirst({
    where: (wishlists, { eq }) => eq(wishlists.ownerId, userId),
  });

  if (!ownWishlist) {
    return { success: true };
  }

  await db
    .delete(schema.wishlistMembers)
    .where(
      and(
        eq(schema.wishlistMembers.wishlistId, ownWishlist.id),
        eq(schema.wishlistMembers.userId, memberUserId),
      ),
    );

  revalidatePath("/");

  return { success: true };
}
