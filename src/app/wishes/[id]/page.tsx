import Link from "next/link";
import { notFound } from "next/navigation";

// A wish will come from the database for the current URL, so this route may render per request.
export const instant = false;

const wishes = {
  "1": {
    title: "Noise-cancelling headphones",
    description: "For focused work and long flights. Comfortable enough for long sessions, with a warm sound profile and a useful travel case.",
    price: "€229.00",
    categories: ["Me"],
    status: "Active",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1400&q=85",
    photos: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1400&q=85",
      "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80",
    ],
  },
  "2": { title: "Building blocks set", description: "A creative set for weekend family projects, designed for building together.", price: "€59.00", categories: ["Children"], status: "Active", image: "https://images.unsplash.com/photo-1596464716127-f2a82984de30?auto=format&fit=crop&w=1400&q=85", photos: ["https://images.unsplash.com/photo-1596464716127-f2a82984de30?auto=format&fit=crop&w=1400&q=85"] },
  "3": { title: "Ceramic tea set", description: "Soft, everyday cups for slow mornings and sharing tea at home.", price: "€78.00", categories: ["Wife", "Me"], status: "Purchased", image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=1400&q=85", photos: ["https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=1400&q=85"] },
  "4": { title: "Adventure backpack", description: "Lightweight and roomy for small day trips and everyday adventures.", price: "€115.00", categories: ["Me"], status: "Active", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1400&q=85", photos: ["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1400&q=85"] },
  "5": { title: "Story projector", description: "For calm bedtime stories in the children’s room.", price: "€44.00", categories: ["Children"], status: "Active", image: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1400&q=85", photos: ["https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1400&q=85"] },
  "6": { title: "Weekend spa basket", description: "A thoughtful collection of small self-care treats for an unhurried weekend.", price: "€68.00", categories: ["Wife"], status: "Active", image: "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=1400&q=85", photos: ["https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=1400&q=85"] },
};

export default async function WishDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const wish = wishes[id as keyof typeof wishes];
  if (!wish) notFound();

  return (
    <main className="min-h-screen bg-stone-50 px-4 py-6 text-stone-900 sm:px-8 sm:py-10 dark:bg-[#161513] dark:text-stone-100">
      <div className="mx-auto max-w-6xl">
        <Link className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-stone-950 dark:text-stone-400 dark:hover:text-stone-100" href="/">
          ← Back to wishlist
        </Link>
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
          <section>
            <div className="aspect-square bg-stone-200 dark:bg-stone-800" style={{ backgroundImage: `url(${wish.image})`, backgroundPosition: "center", backgroundSize: "cover" }} />
            <div className="mt-3 grid grid-cols-3 gap-3">
              {wish.photos.map((photo, index) => (
                <div className={`aspect-square bg-cover bg-center ${index === 0 ? "ring-2 ring-stone-900 dark:ring-amber-100" : "opacity-65"}`} key={photo} style={{ backgroundImage: `url(${photo})` }} />
              ))}
            </div>
            <p className="mt-3 text-xs text-stone-500 dark:text-stone-400">Prototype gallery · multiple photos will be stored in a defined order.</p>
          </section>
          <section className="lg:pt-4">
            <div className="flex items-start justify-between gap-5">
              <span className="border border-stone-300 bg-white px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-stone-600 dark:border-stone-700 dark:bg-[#1d1b19] dark:text-stone-300">{wish.status}</span>
              <div className="flex gap-2">
                <button aria-label="Edit wish" className="border border-stone-300 bg-white px-3 py-2 text-sm font-medium hover:bg-stone-100 dark:border-stone-700 dark:bg-[#1d1b19] dark:hover:bg-stone-800">✎ <span className="sr-only sm:not-sr-only">Edit</span></button>
                <button aria-label="Delete wish" className="border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-950 dark:bg-[#1d1b19] dark:text-red-300 dark:hover:bg-red-950/30">⌫ <span className="sr-only sm:not-sr-only">Delete</span></button>
              </div>
            </div>
            <h1 className="mt-7 text-4xl font-semibold tracking-tight sm:text-5xl">{wish.title}</h1>
            <p className="mt-4 text-2xl font-semibold">{wish.price}</p>
            <div className="mt-6 flex flex-wrap gap-2">{wish.categories.map((category) => <span className="bg-violet-100 px-2.5 py-1 text-xs font-medium text-violet-700 dark:bg-violet-950 dark:text-violet-200" key={category}>{category}</span>)}</div>
            <div className="mt-8 border-y border-stone-200 py-6 dark:border-stone-800"><h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">Description</h2><p className="mt-3 max-w-prose leading-7 text-stone-700 dark:text-stone-300">{wish.description}</p></div>
            <div className="mt-6 flex flex-wrap gap-3"><button className="bg-stone-900 px-4 py-3 text-sm font-semibold text-white dark:bg-amber-100 dark:text-stone-950">Mark as purchased</button><button className="border border-stone-300 bg-white px-4 py-3 text-sm font-semibold hover:bg-stone-100 dark:border-stone-700 dark:bg-[#1d1b19] dark:hover:bg-stone-800">Archive wish</button></div>
            <p className="mt-3 text-xs text-stone-500 dark:text-stone-400">These actions become persistent when the Postgres data layer is added.</p>
          </section>
        </div>
      </div>
    </main>
  );
}
