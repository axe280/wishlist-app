"use client";

import * as React from "react";
import {
  shareWishlist,
  unshareWishlist,
  type SharedUser,
} from "@/app/actions/sharing.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ShareWishlistProps {
  sharedWith: SharedUser[];
  sharedBy: SharedUser[];
}

export function ShareWishlist({ sharedWith, sharedBy }: ShareWishlistProps) {
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState<string | null>(null);
  const [isPending, setIsPending] = React.useState(false);

  const handleShare = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setIsPending(true);

    try {
      const result = await shareWishlist(email);

      if (!result.success) {
        setError(result.error);
        return;
      }

      setEmail("");
      setMessage("Wishlist shared");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not share wishlist");
    } finally {
      setIsPending(false);
    }
  };

  const handleUnshare = async (userId: string) => {
    setError(null);
    setMessage(null);

    try {
      await unshareWishlist(userId);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not remove shared user",
      );
    }
  };

  return (
    <section className="mt-6 rounded border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-800/60">
      <h2 className="text-sm font-semibold">Share your wishlist</h2>
      <p className="mt-1 text-xs leading-5 text-stone-500 dark:text-stone-400">
        Share with a family member by their Google email.
      </p>
      <form className="mt-3 space-y-2" onSubmit={handleShare}>
        <Input
          type="email"
          aria-label="Email to share with"
          placeholder="family@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <Button
          type="submit"
          className="w-full bg-stone-900 px-3 py-2 text-white hover:bg-stone-700 dark:bg-amber-100 dark:text-stone-950 dark:hover:bg-amber-200"
          disabled={isPending}
        >
          {isPending ? "Sharing..." : "Share"}
        </Button>
      </form>

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
      {message && <p className="mt-2 text-xs text-emerald-700">{message}</p>}

      {sharedWith.length > 0 && (
        <div className="mt-3">
          <p className="text-xs font-medium text-stone-500 dark:text-stone-400">
            Shared with
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {sharedWith.map((user) => (
              <span
                key={user.userId}
                className="inline-flex items-center gap-1.5 rounded bg-white px-2 py-1 text-xs dark:bg-stone-900"
              >
                {user.name || user.email}
                <button
                  type="button"
                  aria-label={`Stop sharing with ${user.email}`}
                  className="text-stone-500 hover:text-red-600"
                  onClick={() => handleUnshare(user.userId)}
                >
                  ✕
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {sharedBy.length > 0 && (
        <div className="mt-3">
          <p className="text-xs font-medium text-stone-500 dark:text-stone-400">
            Shared with you
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {sharedBy.map((user) => (
              <span
                key={user.userId}
                className="rounded bg-white px-2 py-1 text-xs dark:bg-stone-900"
              >
                {user.name || user.email}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
