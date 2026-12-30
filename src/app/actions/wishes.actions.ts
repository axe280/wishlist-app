"use server";

import { db } from "@/db/index";
import * as schema from "@/db/schema";
import { and, desc, eq, or } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { Category } from "@/types";
import { del } from "@vercel/blob";
import { auth } from "@/auth";
import { connection } from "next/server";

export type WishAuthor = {
  id: string;
  name: string;
  email: string;
};

export type WishListItem = {
  id: string;
  title: string;
  description: string;
  price: string;
  categories: Category[];
  image: string;
  productUrl: string;
  purchased: boolean;
  status: "active" | "purchased" | "archived";
  author: WishAuthor;
  isOwner: boolean;
};

type WishStatus = "active" | "purchased" | "archived";

type WishInput = {
  title: string;
  description: string;
  price: string;
  categories: string[];
  image: string;
  productUrl: string;
  status?: WishStatus;
};

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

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

function validateImage(image: string) {
  if (!image) return;

  try {
    const url = new URL(image);

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      throw new Error();
    }
  } catch {
    throw new Error("Invalid image URL provided");
  }
}

function validateProductUrl(url: string) {
  if (!url) return;

  try {
    const parsed = new URL(url);

    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      throw new Error();
    }
  } catch {
    throw new Error("Invalid product link provided");
  }
}

function parsePrice(price: string) {
  const amount = price ? parseInt(price.replace(/[^0-9]/g, "")) || 0 : 0;

  // Support explicit currency symbols.
  const currencyMatch = price.match(/€|\\$|£/);

  const currency = currencyMatch
    ? currencyMatch[0] === "€"
      ? "EUR"
      : currencyMatch[0] === "$"
        ? "USD"
        : "GBP"
    : "EUR";

  return { amount, currency };
}

function formatPrice(currency: string, amount: number | null) {
  const symbols: Record<string, string> = {
    EUR: "€",
    USD: "$",
    GBP: "£",
  };

  return `${symbols[currency] ?? currency}${amount ?? 0}`;
}

function mapWish(
  wish: typeof schema.wishes.$inferSelect,
  author: WishAuthor,
  isOwner: boolean,
): WishListItem {
  return {
    id: wish.id,
    title: wish.title,
    description: wish.description ?? "",
    price: formatPrice(wish.currency, wish.priceAmount),
    categories: [],
    image: wish.imageUrl ?? "",
    productUrl: wish.productUrl ?? "",
    purchased: wish.status === "purchased",
    status: wish.status,
    author,
    isOwner,
  };
}

// -----------------------------------------------------------------------------
// Wishlist
// -----------------------------------------------------------------------------

export async function getOrCreateWishlist(userId: string) {
  // Never trust a userId supplied by a client.
  // This helper should only be called internally with an authenticated ID.
  const existing = await getUserWishlist(userId);

  if (existing) {
    return existing.id;
  }

  const [wishlist] = await db
    .insert(schema.wishlists)
    .values({
      ownerId: userId,
      name: "My wishlist",
    })
    .onConflictDoNothing({
      target: schema.wishlists.ownerId,
    })
    .returning();

  if (wishlist) {
    return wishlist.id;
  }

  // Handle simultaneous wishlist creation.
  const createdWishlist = await getUserWishlist(userId);

  if (!createdWishlist) {
    throw new Error("Could not create or retrieve wishlist");
  }

  return createdWishlist.id;
}

// -----------------------------------------------------------------------------
// Add wish
// -----------------------------------------------------------------------------

export async function addWish(data: WishInput) {
  const userId = await requireUser();

  validateImage(data.image);
  validateProductUrl(data.productUrl);

  const wishlistId = await getOrCreateWishlist(userId);

  const { amount, currency } = parsePrice(data.price);

  const wishId = crypto.randomUUID();

  await db.insert(schema.wishes).values({
    id: wishId,
    wishlistId,
    title: data.title,
    description: data.description,
    priceAmount: amount,
    currency,
    imageUrl: data.image || null,
    productUrl: data.productUrl || null,
    status: data.status ?? "active",
  });

  // Categories can be associated here once category creation/
  // validation is connected to your UI.

  revalidatePath("/");

  return {
    success: true,
    wishId,
  };
}

// -----------------------------------------------------------------------------
// Delete wish
// -----------------------------------------------------------------------------

export async function deleteWish(wishId: string) {
  const userId = await requireUser();

  const wishlist = await getUserWishlist(userId);

  if (!wishlist) {
    throw new Error("Wishlist not found");
  }

  // Verify ownership before deleting anything.
  const wish = await db.query.wishes.findFirst({
    where: (wishes, { eq, and }) =>
      and(eq(wishes.id, wishId), eq(wishes.wishlistId, wishlist.id)),
  });

  if (!wish) {
    throw new Error("Wish not found");
  }

  // Delete from database first.
  await db
    .delete(schema.wishes)
    .where(
      and(
        eq(schema.wishes.id, wishId),
        eq(schema.wishes.wishlistId, wishlist.id),
      ),
    );

  // Best-effort image deletion.
  if (wish.imageUrl) {
    try {
      const url = new URL(wish.imageUrl);

      // Only delete Vercel Blob URLs belonging to your storage.
      if (
        url.hostname.endsWith(".public.blob.vercel-storage.com") ||
        url.hostname.endsWith(".blob.vercel-storage.com")
      ) {
        await del(wish.imageUrl, {
          token: process.env.BLOB_READ_WRITE_TOKEN!,
        });
      }
    } catch (error) {
      console.error("Failed to delete wish image:", error);
    }
  }

  revalidatePath("/");

  return { success: true };
}

// -----------------------------------------------------------------------------
// Edit wish
// -----------------------------------------------------------------------------

export async function editWish(
  wishId: string,
  data: WishInput & { status: WishStatus },
) {
  const userId = await requireUser();

  validateImage(data.image);
  validateProductUrl(data.productUrl);

  const wishlist = await getUserWishlist(userId);

  if (!wishlist) {
    throw new Error("Wishlist not found");
  }

  const { amount, currency } = parsePrice(data.price);

  // Update only if the wish belongs to the authenticated user.
  const updated = await db
    .update(schema.wishes)
    .set({
      title: data.title,
      description: data.description,
      priceAmount: amount,
      currency,
      imageUrl: data.image || null,
      productUrl: data.productUrl || null,
      status: data.status,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(schema.wishes.id, wishId),
        eq(schema.wishes.wishlistId, wishlist.id),
      ),
    )
    .returning({ id: schema.wishes.id });

  if (updated.length === 0) {
    throw new Error("Wish not found");
  }

  revalidatePath("/");

  return { success: true };
}

// -----------------------------------------------------------------------------
// Get all wishes (own and shared)
// -----------------------------------------------------------------------------

export async function getWishes(): Promise<WishListItem[]> {
  const userId = await requireUser();

  const rows = await db
    .select({
      wish: schema.wishes,
      ownerId: schema.wishlists.ownerId,
      ownerName: schema.users.name,
      ownerEmail: schema.users.email,
    })
    .from(schema.wishes)
    .innerJoin(
      schema.wishlists,
      eq(schema.wishes.wishlistId, schema.wishlists.id),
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
    .orderBy(desc(schema.wishes.createdAt));

  const seen = new Set<string>();

  return rows.reduce<WishListItem[]>((items, row) => {
    if (seen.has(row.wish.id)) return items;
    seen.add(row.wish.id);

    items.push(
      mapWish(
        row.wish,
        {
          id: row.ownerId,
          name: row.ownerName ?? "",
          email: row.ownerEmail,
        },
        row.ownerId === userId,
      ),
    );

    return items;
  }, []);
}

// -----------------------------------------------------------------------------
// Get wish by ID (own or shared)
// -----------------------------------------------------------------------------

export async function getWishById(id: string): Promise<WishListItem | null> {
  const userId = await requireUser();

  const rows = await db
    .select({
      wish: schema.wishes,
      ownerId: schema.wishlists.ownerId,
      ownerName: schema.users.name,
      ownerEmail: schema.users.email,
    })
    .from(schema.wishes)
    .innerJoin(
      schema.wishlists,
      eq(schema.wishes.wishlistId, schema.wishlists.id),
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
      and(
        eq(schema.wishes.id, id),
        or(
          eq(schema.wishlists.ownerId, userId),
          eq(schema.wishlistMembers.userId, userId),
        ),
      ),
    )
    .limit(1);

  const row = rows[0];

  if (!row) {
    return null;
  }

  return mapWish(
    row.wish,
    {
      id: row.ownerId,
      name: row.ownerName ?? "",
      email: row.ownerEmail,
    },
    row.ownerId === userId,
  );
}
