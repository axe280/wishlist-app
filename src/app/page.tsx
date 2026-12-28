"use client";

import { ChangeEvent, FormEvent, useState, useEffect } from "react";
import Link from "next/link";
import { WishForm } from "@/components/wishlist/WishForm";
import { WishCard } from "@/components/wishlist/WishCard";
import { NavItem } from "@/components/ui/nav-item";
import { MobileNav } from "@/components/ui/mobile-nav";
import { TextField } from "@/components/ui/text-field";


import {
  addWish,
  deleteWish,
  editWish,
  getOrCreateDefaultWishlist,
  getWishes,
  WishListItem,
} from "@/app/actions/wishes.actions";
import type { Category } from "@/types";

export default function Home() {
  const [wishes, setWishes] = useState<WishListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [isDark, setIsDark] = useState(false);

  // Fetch wishes from server on mount
  useEffect(() => {
    async function fetchWishes() {
      // Since we don't have a getWishes server action yet, we'll
      // initialize with empty state and let the form add items
      // In a full implementation, you'd fetch from an API route
      console.log("Fetching wishes - would call API in production");
      try {
        const result = await getWishes();
        setWishes(result);
      } catch (error) {
        console.error("Failed to fetch wishes:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchWishes();
  }, []);

  function togglePurchased(id: string) {
    // Update wish status via server action
    const currentWish = wishes.find((w) => w.id === id);
    if (currentWish) {
      editWish(id, {
        title: currentWish.title,
        description: currentWish.description,
        price: currentWish.price,
        categories: currentWish.categories,
        image: currentWish.image,
        status: currentWish.status === "active" ? "purchased" : "active",
      });
    }
  }

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      // We'll pass this to the form submission
    }
  };

  const handleSubmit = async (data: {
    title: string;
    description: string;
    price: string;
    categories: Category[];
    image: string;
  }) => {
    try {
      const wishlistId = await getOrCreateDefaultWishlist();

      await addWish({
        wishlistId,
        title: data.title,
        description: data.description,
        price: data.price,
        categories: data.categories,
        image: data.image,
        status: "active",
      });
      setShowForm(false);

      const updatedWishes = await getWishes();
      setWishes(updatedWishes);
    } catch (error) {
      console.error("Failed to add wish:", error);
    }
    // Refresh wishes list
    // In a real app, we'd refetch here
  };

  const handleDelete = async (id: string) => {
    await deleteWish(id);
    setWishes((current) => current.filter((w) => w.id !== id));
  };

  const handleEdit = (wish: {
    id: string;
    title: string;
    description: string;
    price: string;
    categories: Category[];
    image: string;
    purchased: boolean;
    status: "active" | "purchased" | "archived";
  }) => {
    // Open form with existing wish data
    setShowForm(true);
    // We'd pre-fill the form - for now just set state
  };

  return (
    <div className={isDark ? "dark" : ""}>
      <div className="min-h-screen bg-stone-50 text-stone-900 transition-colors dark:bg-[#161513] dark:text-stone-100">
        <aside className="fixed inset-y-0 left-0 z-20 hidden w-72 flex-col border-r border-stone-200 bg-white px-5 py-7 dark:border-stone-800 dark:bg-[#1d1b19] lg:flex">
          <div className="mb-12 flex items-center gap-3 px-2">
            <div className="grid size-10 place-items-center rounded bg-stone-900 text-lg text-white dark:bg-amber-100 dark:text-stone-900">
              W
            </div>
            <div>
              <p className="font-semibold tracking-tight">Wishful</p>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Family wishlist
              </p>
            </div>
          </div>
          <nav className="space-y-1" aria-label="Main navigation">
            <NavItem icon="⌂" label="My wishlist" active />
            <NavItem icon="♧" label="Shared with me" />
            <NavItem icon="◇" label="Categories" />
          </nav>
          <div className="mt-auto space-y-4">
            <div className="rounded bg-stone-100 p-4 dark:bg-stone-800/80">
              <p className="text-sm font-medium">Sharing comes next</p>
              <p className="mt-1 text-xs leading-5 text-stone-500 dark:text-stone-400">
                Invite family members after sign-in is added.
              </p>
            </div>
            <button
              className="flex w-full items-center gap-3 rounded px-3 py-2.5 text-sm text-stone-600 transition hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
              onClick={() => setIsDark((current) => !current)}
            >
              <span className="text-lg">{isDark ? "☼" : "◐"}</span>
              {isDark ? "Use light theme" : "Use dark theme"}
            </button>
            <NavItem icon="⚙" label="Settings" />
            <div className="flex items-center gap-3 border-t border-stone-200 px-2 pt-5 dark:border-stone-800">
              <div className="grid size-9 place-items-center rounded bg-amber-200 text-sm font-bold text-amber-950">
                A
              </div>
              <div>
                <p className="text-sm font-medium">Alex's family</p>
                <p className="text-xs text-stone-500">alex@example.com</p>
              </div>
            </div>
          </div>
        </aside>

        <main className="mx-auto max-w-[1580px] px-4 pb-28 pt-6 sm:px-7 lg:ml-72 lg:px-10 lg:pb-10 lg:pt-10">
          <header className="flex flex-wrap items-start justify-between gap-5">
            <div>
              <p className="mb-2 text-sm font-medium text-stone-500 dark:text-stone-400">
                Alex's ongoing list
              </p>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                My wishlist
              </h1>
              <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
                Save ideas for now, later, and the people you love.
              </p>
            </div>
            <button
              className="rounded bg-stone-900 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-700 dark:bg-amber-100 dark:text-stone-950 dark:hover:bg-amber-200"
              onClick={() => setShowForm(true)}
            >
              + Add a wish
            </button>
          </header>
          <section
            className="mt-9 flex flex-wrap items-center gap-2"
            aria-label="Filter by category"
          >
            <button className="rounded border px-4 py-2 text-sm font-medium transition border-stone-900 bg-stone-900 text-white dark:border-amber-100 dark:bg-amber-100 dark:text-stone-950">
              All items
            </button>
          </section>
          <section className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {wishes.map((wish) => (
              <WishCard
                key={wish.id}
                wish={wish}
                onToggle={() => togglePurchased(wish.id)}
                onDelete={() => handleDelete(wish.id)}
                onEdit={() => handleEdit(wish)}
              />
            ))}
            {wishes.length === 0 && (
              <div className="col-span-12 sm:col-span-6 lg:col-span-4 xl:col-span-3 2xl:col-span-2 p-8 text-center text-stone-500 dark:text-stone-400">
                <p>Add your first wish using the form above</p>
              </div>
            )}
          </section>
        </main>

        <nav
          className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-stone-200 bg-white/95 px-2 py-2 backdrop-blur dark:border-stone-800 dark:bg-[#1d1b19]/95 lg:hidden"
          aria-label="Mobile navigation"
        >
          <MobileNav icon="⌂" label="Wishlist" active />
          <MobileNav icon="♧" label="Shared" />
          <button
            className="-mt-7 grid size-14 place-items-center rounded bg-stone-900 text-2xl text-white shadow-lg dark:bg-amber-100 dark:text-stone-950"
            onClick={() => setShowForm(true)}
            aria-label="Add a wish"
          >
            +
          </button>
          <MobileNav icon="◇" label="Categories" />
          <button
            className="flex flex-col items-center gap-0.5 px-3 py-1 text-xs text-stone-500 dark:text-stone-400"
            onClick={() => setIsDark((current) => !current)}
          >
            <span className="text-lg">{isDark ? "☼" : "◐"}</span>Theme
          </button>
        </nav>
        {showForm && (
          <WishForm
            onToggle={() => setShowForm(false)}
            onClose={() => setShowForm(false)}
            onSubmit={handleSubmit}
            onImageUpload={handleImageUpload}
          />
        )}
      </div>
    </div>
  );
}
