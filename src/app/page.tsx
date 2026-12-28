"use client";

import { ChangeEvent, FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { WishCard } from "@/components/wishlist/WishCard";
import { WishForm } from "@/components/wishlist/WishForm";
import { NavItem } from "@/components/ui/nav-item";
import { MobileNav } from "@/components/ui/mobile-nav";
import { TextField } from "@/components/ui/text-field";

type Category = "Me" | "Children" | "Wife";
type Wish = { id: number; title: string; description: string; price: string; categories: Category[]; image: string; purchased: boolean };

const categories: Category[] = ["Me", "Children", "Wife"];
const initialWishes: Wish[] = [
  { id: 1, title: "Noise-cancelling headphones", description: "For focused work and long flights.", price: "€229", categories: ["Me"], image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80", purchased: false },
  { id: 2, title: "Building blocks set", description: "A creative set for weekend family projects.", price: "€59", categories: ["Children"], image: "https://images.unsplash.com/photo-1596464716127-f2a82984de30?auto=format&fit=crop&w=800&q=80", purchased: false },
  { id: 3, title: "Ceramic tea set", description: "Soft, everyday cups for slow mornings.", price: "€78", categories: ["Wife", "Me"], image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80", purchased: true },
  { id: 4, title: "Adventure backpack", description: "Lightweight and roomy for small day trips.", price: "€115", categories: ["Me"], image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80", purchased: false },
  { id: 5, title: "Story projector", description: "For calm bedtime stories in the children’s room.", price: "€44", categories: ["Children"], image: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=800&q=80", purchased: false },
  { id: 6, title: "Weekend spa basket", description: "A thoughtful collection of small self-care treats.", price: "€68", categories: ["Wife"], image: "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=800&q=80", purchased: false },
];
const categoryColors: Record<Category, string> = {
  Me: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-200",
  Children: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-200",
  Wife: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-200",
};

export default function Home() {
  const [wishes, setWishes] = useState(initialWishes);
  const [filter, setFilter] = useState<Category | "All">("All");
  const [isDark, setIsDark] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", price: "", categories: [] as Category[], image: "" });
  const visibleWishes = useMemo(() => filter === "All" ? wishes : wishes.filter((wish) => wish.categories.includes(filter)), [filter, wishes]);

  function togglePurchased(id: number) {
    setWishes((current) => current.map((wish) => wish.id === id ? { ...wish, purchased: !wish.purchased } : wish));
  }
  function toggleCategory(category: Category) {
    setForm((current) => ({ ...current, categories: current.categories.includes(category) ? current.categories.filter((value) => value !== category) : [...current.categories, category] }));
  }
  function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) setForm((current) => ({ ...current, image: URL.createObjectURL(file) }));
  }
  function closeForm() { setForm({ title: "", description: "", price: "", categories: [], image: "" }); setShowForm(false); }
  function addWish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.title.trim()) return;
    setWishes((current) => [{ id: Date.now(), title: form.title.trim(), description: form.description.trim() || "No description yet.", price: form.price.trim() || "Price not set", categories: form.categories, image: form.image, purchased: false }, ...current]);
    closeForm();
  }

  return (
    <div className={isDark ? "dark" : ""}>
      <div className="min-h-screen bg-stone-50 text-stone-900 transition-colors dark:bg-[#161513] dark:text-stone-100">
        <aside className="fixed inset-y-0 left-0 z-20 hidden w-72 flex-col border-r border-stone-200 bg-white px-5 py-7 dark:border-stone-800 dark:bg-[#1d1b19] lg:flex">
          <div className="mb-12 flex items-center gap-3 px-2"><div className="grid size-10 place-items-center rounded bg-stone-900 text-lg text-white dark:bg-amber-100 dark:text-stone-900">W</div><div><p className="font-semibold tracking-tight">Wishful</p><p className="text-xs text-stone-500 dark:text-stone-400">Family wishlist</p></div></div>
          <nav className="space-y-1" aria-label="Main navigation">
            <NavItem icon="⌂" label="My wishlist" active />
            <NavItem icon="♧" label="Shared with me" />
            <NavItem icon="◇" label="Categories" />
          </nav>
          <div className="mt-auto space-y-4">
            <div className="rounded bg-stone-100 p-4 dark:bg-stone-800/80">
              <p className="text-sm font-medium">Sharing comes next</p>
              <p className="mt-1 text-xs leading-5 text-stone-500 dark:text-stone-400">Invite family members after sign-in is added.</p>
            </div>
            <button className="flex w-full items-center gap-3 rounded px-3 py-2.5 text-sm text-stone-600 transition hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800" onClick={() => setIsDark((current) => !current)}>
              <span className="text-lg">{isDark ? "☼" : "◐"}</span>
              {isDark ? "Use light theme" : "Use dark theme"}
            </button>
            <NavItem icon="⚙" label="Settings" />
            <div className="flex items-center gap-3 border-t border-stone-200 px-2 pt-5 dark:border-stone-800">
              <div className="grid size-9 place-items-center rounded bg-amber-200 text-sm font-bold text-amber-950">A</div>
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
              <p className="mb-2 text-sm font-medium text-stone-500 dark:text-stone-400">Alex's ongoing list</p>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">My wishlist</h1>
              <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">Save ideas for now, later, and the people you love.</p>
            </div>
            <button className="rounded bg-stone-900 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-700 dark:bg-amber-100 dark:text-stone-950 dark:hover:bg-amber-200" onClick={() => setShowForm(true)}>+ Add a wish</button>
          </header>
          <section className="mt-9 flex flex-wrap items-center gap-2" aria-label="Filter by category">
            {(["All", ...categories] as const).map((category) => (
              <button
                className={`rounded border px-4 py-2 text-sm font-medium transition ${filter === category ? "border-stone-900 bg-stone-900 text-white dark:border-amber-100 dark:bg-amber-100 dark:text-stone-950" : "border-stone-200 bg-white text-stone-600 hover:border-stone-400 dark:border-stone-800 dark:bg-[#1d1b19] dark:text-stone-300 dark:hover:border-stone-600"}`}
                key={category}
                onClick={() => setFilter(category)}
              >
                {category === "All" ? `All items · ${wishes.length}` : category}
              </button>
            ))}
          </section>
          <section className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {visibleWishes.map((wish) => (
              <WishCard key={wish.id} wish={wish} onToggle={() => togglePurchased(wish.id)} />
            ))}
          </section>
        </main>

        <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-stone-200 bg-white/95 px-2 py-2 backdrop-blur dark:border-stone-800 dark:bg-[#1d1b19]/95 lg:hidden" aria-label="Mobile navigation">
          <MobileNav icon="⌂" label="Wishlist" active />
          <MobileNav icon="♧" label="Shared" />
          <button className="-mt-7 grid size-14 place-items-center rounded bg-stone-900 text-2xl text-white shadow-lg dark:bg-amber-100 dark:text-stone-950" onClick={() => setShowForm(true)} aria-label="Add a wish">
            +
          </button>
          <MobileNav icon="◇" label="Categories" />
          <button className="flex flex-col items-center gap-0.5 px-3 py-1 text-xs text-stone-500 dark:text-stone-400" onClick={() => setIsDark((current) => !current)}>
            <span className="text-lg">{isDark ? "☼" : "◐"}</span>Theme
          </button>
        </nav>
        {showForm && (
          <WishForm
            form={form}
            onChange={setForm}
            onUpload={handleImageUpload}
            onToggleCategory={toggleCategory}
            onClose={closeForm}
            onSubmit={addWish}
          />
        )}
      </div>
    </div>
  );
}