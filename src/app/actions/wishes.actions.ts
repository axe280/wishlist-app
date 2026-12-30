"use server";

import { db } from "@/db/index";
import * as schema from "@/db/schema";
import {
  and,
  count,
  desc,
  eq,
  exists,
  inArray,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import { revalidatePath } from "next/cache";
import type { WishCategory } from "@/types";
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
  categories: WishCategory[];
  image: string;
  productUrl: string;
  purchased: boolean;
  status: "active" | "purchased" | "archived";
  author: WishAuthor;
  isOwner: boolean;
};

const WISHES_PAGE_SIZE = 9;

export type WishPageResult = {
  wishes: WishListItem[];
  total: number;
  page: number;
  totalPages: number;
};

type GetWishesOptions = {
  categories?: string[];
  purchased?: boolean;
  page?: number;
};

type WishStatus = "active" | "purchased" | "archived";

type WishInput = {
  title: string;
  description: string;
  price: string;
  categoryIds: string[];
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
  const trimmed = price.trim();

  // Support explicit currency symbols.
  const currency = trimmed.includes("€")
    ? "EUR"
    : trimmed.includes("$")
      ? "USD"
      : trimmed.includes("£")
        ? "GBP"
        : "EUR";

  let numeric = trimmed.replace(/[^0-9.,]/g, "");
  const lastComma = numeric.lastIndexOf(",");
  const lastDot = numeric.lastIndexOf(".");

  if (lastComma !== -1 && lastDot !== -1) {
    // Whichever separator comes last is the decimal separator.
    numeric =
      lastComma > lastDot
        ? numeric.replace(/\./g, "").replace(",", ".")
        : numeric.replace(/,/g, "");
  } else if (lastComma !== -1) {
    const decimals = numeric.length - lastComma - 1;

    numeric =
      decimals > 0 && decimals <= 2
        ? numeric.replace(",", ".")
        : numeric.replace(/,/g, "");
  } else if (lastDot !== -1 && numeric.indexOf(".") !== lastDot) {
    // Multiple dots with no comma: treat them as thousands separators.
    numeric = numeric.replace(/\./g, "");
  }

  const value = Number.parseFloat(numeric);

  if (!Number.isFinite(value) || value < 0) {
    return { amount: 0, currency };
  }

  // Store money as integer minor units (e.g. 44.99 EUR -> 4499).
  return { amount: Math.round(value * 100), currency };
}

function formatPrice(currency: string, amount: number | null) {
  const symbols: Record<string, string> = {
    EUR: "€",
    USD: "$",
    GBP: "£",
  };

  return `${symbols[currency] ?? currency}${((amount ?? 0) / 100).toFixed(2)}`;
}

function mapWish(
  wish: typeof schema.wishes.$inferSelect,
  author: WishAuthor,
  isOwner: boolean,
  categories: WishCategory[],
): WishListItem {
  return {
    id: wish.id,
    title: wish.title,
    description: wish.description ?? "",
    price: formatPrice(wish.currency, wish.priceAmount),
    categories,
    image: wish.imageUrl ?? "",
    productUrl: wish.productUrl ?? "",
    purchased: wish.status === "purchased",
    status: wish.status,
    author,
    isOwner,
  };
}

async function getCategoriesByWishIds(wishIds: string[]) {
  const map = new Map<string, WishCategory[]>();

  if (wishIds.length === 0) {
    return map;
  }

  const rows = await db
    .select({
      wishId: schema.wishCategories.wishId,
      id: schema.categories.id,
      name: schema.categories.name,
      color: schema.categories.color,
    })
    .from(schema.wishCategories)
    .innerJoin(
      schema.categories,
      eq(schema.wishCategories.categoryId, schema.categories.id),
    )
    .where(inArray(schema.wishCategories.wishId, wishIds))
    .orderBy(schema.categories.name);

  for (const row of rows) {
    const list = map.get(row.wishId) ?? [];
    list.push({ id: row.id, name: row.name, color: row.color });
    map.set(row.wishId, list);
  }

  return map;
}

async function getAccessibleCategoryIds(
  userId: string,
  categoryIds: string[],
) {
  if (categoryIds.length === 0) {
    return [];
  }

  const uniqueIds = [...new Set(categoryIds)];
  const rows = await db
    .select({ id: schema.categories.id })
    .from(schema.categories)
    .innerJoin(
      schema.wishlists,
      eq(schema.categories.wishlistId, schema.wishlists.id),
    )
    .where(
      and(
        inArray(schema.categories.id, uniqueIds),
        or(
          eq(schema.wishlists.ownerId, userId),
          exists(
            db
              .select({ one: sql`1` })
              .from(schema.wishlistMembers)
              .where(
                and(
                  eq(schema.wishlistMembers.wishlistId, schema.wishlists.id),
                  eq(schema.wishlistMembers.userId, userId),
                ),
              ),
          ),
        ),
      ),
    );

  return rows.map((row) => row.id);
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

  const categoryIds = await getAccessibleCategoryIds(
    userId,
    data.categoryIds ?? [],
  );

  if (categoryIds.length > 0) {
    await db.insert(schema.wishCategories).values(
      categoryIds.map((categoryId) => ({
        wishId,
        categoryId,
      })),
    );
  }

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

  const categoryIds = await getAccessibleCategoryIds(
    userId,
    data.categoryIds ?? [],
  );

  await db
    .delete(schema.wishCategories)
    .where(eq(schema.wishCategories.wishId, wishId));

  if (categoryIds.length > 0) {
    await db.insert(schema.wishCategories).values(
      categoryIds.map((categoryId) => ({
        wishId,
        categoryId,
      })),
    );
  }

  revalidatePath("/");

  return { success: true };
}

// -----------------------------------------------------------------------------
// Get all wishes (own and shared)
// -----------------------------------------------------------------------------

export async function getWishes({
  categories = [],
  purchased = false,
  page = 1,
}: GetWishesOptions = {}): Promise<WishPageResult> {
  const userId = await requireUser();
  const normalizedCategories = [
    ...new Set(
      categories
        .map((category) => category.trim().toLowerCase())
        .filter(Boolean),
    ),
  ];
  const requestedPage =
    Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;

  // Use EXISTS for sharing and category filters so a wish can never be
  // duplicated by the joins, which keeps LIMIT/OFFSET pagination exact.
  const accessCondition = or(
    eq(schema.wishlists.ownerId, userId),
    exists(
      db
        .select({ one: sql`1` })
        .from(schema.wishlistMembers)
        .where(
          and(
            eq(schema.wishlistMembers.wishlistId, schema.wishlists.id),
            eq(schema.wishlistMembers.userId, userId),
          ),
        ),
    ),
  );

  const conditions: SQL[] = [];

  if (accessCondition) {
    conditions.push(accessCondition);
  }

  if (purchased) {
    conditions.push(eq(schema.wishes.status, "purchased"));
  }

  if (normalizedCategories.length > 0) {
    const categoryConditions = normalizedCategories.map((category) =>
      exists(
        db
          .select({ one: sql`1` })
          .from(schema.wishCategories)
          .innerJoin(
            schema.categories,
            eq(schema.wishCategories.categoryId, schema.categories.id),
          )
          .where(
            and(
              eq(schema.wishCategories.wishId, schema.wishes.id),
              eq(sql`lower(trim(${schema.categories.name}))`, category),
            ),
          ),
      ),
    );

    // A wish matches if it belongs to any of the selected categories.
    const categoryCondition = or(...categoryConditions);

    if (categoryCondition) {
      conditions.push(categoryCondition);
    }
  }

  const where = and(...conditions);

  const [totalRow] = await db
    .select({ count: count() })
    .from(schema.wishes)
    .innerJoin(
      schema.wishlists,
      eq(schema.wishes.wishlistId, schema.wishlists.id),
    )
    .where(where);

  const total = Number(totalRow?.count ?? 0);
  const totalPages = Math.max(1, Math.ceil(total / WISHES_PAGE_SIZE));
  const currentPage = Math.min(requestedPage, totalPages);
  const offset = (currentPage - 1) * WISHES_PAGE_SIZE;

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
    .where(where)
    .orderBy(desc(schema.wishes.createdAt), desc(schema.wishes.id))
    .limit(WISHES_PAGE_SIZE)
    .offset(offset);

  const categoriesByWish = await getCategoriesByWishIds(
    rows.map((row) => row.wish.id),
  );

  const wishes = rows.map((row) =>
    mapWish(
      row.wish,
      {
        id: row.ownerId,
        name: row.ownerName ?? "",
        email: row.ownerEmail,
      },
      row.ownerId === userId,
      categoriesByWish.get(row.wish.id) ?? [],
    ),
  );

  return {
    wishes,
    total,
    page: currentPage,
    totalPages,
  };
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

  const categoriesByWish = await getCategoriesByWishIds([row.wish.id]);

  return mapWish(
    row.wish,
    {
      id: row.ownerId,
      name: row.ownerName ?? "",
      email: row.ownerEmail,
    },
    row.ownerId === userId,
    categoriesByWish.get(row.wish.id) ?? [],
  );
}
