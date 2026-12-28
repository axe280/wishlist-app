"use client";

import { ChangeEvent, FormEvent, useMemo, useState } from "react";
import Link from "next/link";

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
          <nav className="space-y-1" aria-label="Main navigation"><NavItem icon="⌂" label="My wishlist" active /><NavItem icon="♧" label="Shared with me" /><NavItem icon="◇" label="Categories" /></nav>
          <div className="mt-auto space-y-4"><div className="rounded bg-stone-100 p-4 dark:bg-stone-800/80"><p className="text-sm font-medium">Sharing comes next</p><p className="mt-1 text-xs leading-5 text-stone-500 dark:text-stone-400">Invite family members after sign-in is added.</p></div><button className="flex w-full items-center gap-3 rounded px-3 py-2.5 text-sm text-stone-600 transition hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800" onClick={() => setIsDark((current) => !current)}><span className="text-lg">{isDark ? "☼" : "◐"}</span>{isDark ? "Use light theme" : "Use dark theme"}</button><NavItem icon="⚙" label="Settings" /><div className="flex items-center gap-3 border-t border-stone-200 px-2 pt-5 dark:border-stone-800"><div className="grid size-9 place-items-center rounded bg-amber-200 text-sm font-bold text-amber-950">A</div><div><p className="text-sm font-medium">Alex’s family</p><p className="text-xs text-stone-500">alex@example.com</p></div></div></div>
        </aside>

        <main className="mx-auto max-w-[1580px] px-4 pb-28 pt-6 sm:px-7 lg:ml-72 lg:px-10 lg:pb-10 lg:pt-10">
          <header className="flex flex-wrap items-start justify-between gap-5"><div><p className="mb-2 text-sm font-medium text-stone-500 dark:text-stone-400">Alex’s ongoing list</p><h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">My wishlist</h1><p className="mt-2 text-sm text-stone-500 dark:text-stone-400">Save ideas for now, later, and the people you love.</p></div><button className="rounded bg-stone-900 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-700 dark:bg-amber-100 dark:text-stone-950 dark:hover:bg-amber-200" onClick={() => setShowForm(true)}>+ Add a wish</button></header>
          <section className="mt-9 flex flex-wrap items-center gap-2" aria-label="Filter by category">{(["All", ...categories] as const).map((category) => <button className={`rounded border px-4 py-2 text-sm font-medium transition ${filter === category ? "border-stone-900 bg-stone-900 text-white dark:border-amber-100 dark:bg-amber-100 dark:text-stone-950" : "border-stone-200 bg-white text-stone-600 hover:border-stone-400 dark:border-stone-800 dark:bg-[#1d1b19] dark:text-stone-300 dark:hover:border-stone-600"}`} key={category} onClick={() => setFilter(category)}>{category === "All" ? `All items · ${wishes.length}` : category}</button>)}<span className="ml-auto hidden rounded bg-stone-200 px-3 py-2 text-xs font-medium text-stone-600 dark:bg-stone-800 dark:text-stone-300 sm:block">Newest first</span></section>
          <section className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{visibleWishes.map((wish) => <WishCard key={wish.id} wish={wish} onToggle={() => togglePurchased(wish.id)} />)}</section>
        </main>

        <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-stone-200 bg-white/95 px-2 py-2 backdrop-blur dark:border-stone-800 dark:bg-[#1d1b19]/95 lg:hidden" aria-label="Mobile navigation"><MobileNav icon="⌂" label="Wishlist" active /><MobileNav icon="♧" label="Shared" /><button className="-mt-7 grid size-14 place-items-center rounded bg-stone-900 text-2xl text-white shadow-lg dark:bg-amber-100 dark:text-stone-950" onClick={() => setShowForm(true)} aria-label="Add a wish">+</button><MobileNav icon="◇" label="Categories" /><button className="flex flex-col items-center gap-0.5 px-3 py-1 text-xs text-stone-500 dark:text-stone-400" onClick={() => setIsDark((current) => !current)}><span className="text-lg">{isDark ? "☼" : "◐"}</span>Theme</button></nav>
        {showForm && <WishForm form={form} onChange={setForm} onUpload={handleImageUpload} onToggleCategory={toggleCategory} onClose={closeForm} onSubmit={addWish} />}
      </div>
    </div>
  );
}

function WishCard({ wish, onToggle }: { wish: Wish; onToggle: () => void }) {
  return <article className={`group overflow-hidden rounded border bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:bg-[#1d1b19] ${wish.purchased ? "border-emerald-200 dark:border-emerald-900" : "border-stone-200 dark:border-stone-800"}`}><div className="relative aspect-[4/3] overflow-hidden bg-stone-200 dark:bg-stone-800">{wish.image ? <div aria-label={wish.title} className={`size-full bg-cover bg-center transition duration-500 group-hover:scale-[1.03] ${wish.purchased ? "opacity-45 grayscale" : ""}`} role="img" style={{ backgroundImage: `url(${wish.image})` }} /> : <div className="grid size-full place-items-center text-4xl text-stone-400">⌑</div>}{wish.purchased && <span className="absolute left-3 top-3 rounded bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white">Purchased</span>}<button aria-label={wish.purchased ? `Mark ${wish.title} as not purchased` : `Mark ${wish.title} as purchased`} className={`absolute right-3 top-3 grid size-9 place-items-center rounded border text-base shadow-sm backdrop-blur transition ${wish.purchased ? "border-emerald-600 bg-emerald-600 text-white" : "border-white/60 bg-white/85 text-stone-700 hover:bg-white"}`} onClick={onToggle}>✓</button></div><div className="p-4"><div className="flex items-start justify-between gap-3"><h2 className={`font-semibold tracking-tight ${wish.purchased ? "text-stone-500 line-through dark:text-stone-400" : ""}`}><Link className="hover:underline" href={`/wishes/${wish.id}`}>{wish.title}</Link></h2><span className="shrink-0 text-sm font-semibold">{wish.price}</span></div><p className="mt-2 line-clamp-2 text-sm leading-5 text-stone-500 dark:text-stone-400">{wish.description}</p><div className="mt-4 flex flex-wrap gap-1.5">{wish.categories.length ? wish.categories.map((category) => <span className={`rounded px-2.5 py-1 text-xs font-medium ${categoryColors[category]}`} key={category}>{category}</span>) : <span className="rounded bg-stone-100 px-2.5 py-1 text-xs text-stone-500 dark:bg-stone-800 dark:text-stone-400">Uncategorized</span>}</div></div></article>;
}

function WishForm({ form, onChange, onUpload, onToggleCategory, onClose, onSubmit }: { form: { title: string; description: string; price: string; categories: Category[]; image: string }; onChange: (form: { title: string; description: string; price: string; categories: Category[]; image: string }) => void; onUpload: (event: ChangeEvent<HTMLInputElement>) => void; onToggleCategory: (category: Category) => void; onClose: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <div className="fixed inset-0 z-40 flex items-end justify-center bg-stone-950/40 p-0 backdrop-blur-sm sm:items-center sm:p-5"><form className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t bg-white p-6 shadow-2xl dark:bg-[#211f1c] sm:rounded sm:p-8" onSubmit={onSubmit}><div className="flex items-start justify-between gap-5"><div><p className="text-sm font-medium text-stone-500">New wishlist item</p><h2 className="mt-1 text-2xl font-semibold tracking-tight">Add a wish</h2></div><button className="grid size-9 place-items-center rounded text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800" type="button" onClick={onClose} aria-label="Close form">×</button></div><div className="mt-7 space-y-5"><TextField label="Title" value={form.title} onChange={(title) => onChange({ ...form, title })} placeholder="What would you like?" required /><div className="grid gap-5 sm:grid-cols-2"><TextField label="Price" value={form.price} onChange={(price) => onChange({ ...form, price })} placeholder="$0" /><label className="block text-sm font-medium">Photo<input className="mt-2 block w-full text-sm text-stone-500 file:mr-3 file:rounded file:border-0 file:bg-stone-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-stone-700 hover:file:bg-stone-200 dark:file:bg-stone-800 dark:file:text-stone-200" type="file" accept="image/*" onChange={onUpload} /></label></div>{form.image && <div className="h-28 rounded bg-cover bg-center" style={{ backgroundImage: `url(${form.image})` }} />}<label className="block text-sm font-medium">Description<textarea className="mt-2 min-h-24 w-full resize-y rounded border border-stone-200 bg-white px-3 py-2.5 text-base outline-none focus:border-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:focus:border-amber-100" value={form.description} onChange={(event) => onChange({ ...form, description: event.target.value })} placeholder="A few helpful details…" /></label><fieldset><legend className="text-sm font-medium">Categories <span className="font-normal text-stone-500">(optional, choose several)</span></legend><div className="mt-2 flex flex-wrap gap-2">{categories.map((category) => <button className={`rounded border px-3 py-1.5 text-sm transition ${form.categories.includes(category) ? "border-stone-900 bg-stone-900 text-white dark:border-amber-100 dark:bg-amber-100 dark:text-stone-950" : "border-stone-200 hover:border-stone-400 dark:border-stone-700"}`} key={category} type="button" onClick={() => onToggleCategory(category)}>{category}</button>)}</div></fieldset></div><div className="mt-8 flex justify-end gap-3"><button className="rounded px-4 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800" type="button" onClick={onClose}>Cancel</button><button className="rounded bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white dark:bg-amber-100 dark:text-stone-950" type="submit">Save wish</button></div></form></div>;
}

function TextField({ label, value, onChange, placeholder, required = false }: { label: string; value: string; onChange: (value: string) => void; placeholder: string; required?: boolean }) { return <label className="block text-sm font-medium">{label}<input className="mt-2 w-full rounded border border-stone-200 bg-white px-3 py-2.5 text-base outline-none focus:border-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:focus:border-amber-100" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} required={required} /></label>; }
function NavItem({ icon, label, active = false }: { icon: string; label: string; active?: boolean }) { return <button className={`flex w-full items-center gap-3 rounded px-3 py-3 text-left text-sm font-medium transition ${active ? "bg-stone-900 text-white dark:bg-amber-100 dark:text-stone-950" : "text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"}`}><span className="text-lg">{icon}</span>{label}</button>; }
function MobileNav({ icon, label, active = false }: { icon: string; label: string; active?: boolean }) { return <button className={`flex flex-col items-center gap-0.5 px-3 py-1 text-xs ${active ? "font-semibold text-stone-950 dark:text-amber-100" : "text-stone-500 dark:text-stone-400"}`}><span className="text-lg">{icon}</span>{label}</button>; }
