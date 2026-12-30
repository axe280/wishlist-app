"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  shareWishlist,
  unshareWishlist,
  type SharedUser,
} from "@/app/actions/sharing.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import {
  CheckIcon,
  ShareIcon,
  UsersIcon,
  XIcon,
} from "@/components/ui/icons";

interface ShareWishlistProps {
  open: boolean;
  onClose: () => void;
  sharedWith: SharedUser[];
  sharedBy: SharedUser[];
}

export function ShareWishlist({
  open,
  onClose,
  sharedWith,
  sharedBy,
}: ShareWishlistProps) {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState<string | null>(null);
  const [isPending, setIsPending] = React.useState(false);

  const handleClose = () => {
    setError(null);
    setMessage(null);
    onClose();
  };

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
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not share wishlist");
    } finally {
      setIsPending(false);
    }
  };

  const handleUnshare = async (userId: string) => {
    setError(null);
    setMessage(null);
    setIsPending(true);

    try {
      await unshareWishlist(userId);
      setMessage("Access removed");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not remove shared user",
      );
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Share your wishlist"
      description="Share with a family member by their Google email."
      icon={<ShareIcon className="size-5" />}
    >
      <form className="space-y-3" onSubmit={handleShare}>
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
          className="h-10 w-full gap-2 bg-stone-900 px-3 py-2 text-sm font-semibold text-white hover:bg-stone-700 dark:bg-amber-100 dark:text-stone-950 dark:hover:bg-amber-200"
          disabled={isPending}
        >
          <ShareIcon className="size-4" />
          {isPending ? "Sharing..." : "Share"}
        </Button>
      </form>

      {error && <p className="mt-3 text-xs text-red-600">{error}</p>}
      {message && (
        <p className="mt-3 flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400">
          <CheckIcon className="size-3.5" />
          {message}
        </p>
      )}

      {sharedWith.length > 0 && (
        <div className="mt-5">
          <p className="flex items-center gap-1.5 text-xs font-medium text-stone-500 dark:text-stone-400">
            <UsersIcon className="size-3.5" />
            Shared with
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {sharedWith.map((user) => (
              <span
                key={user.userId}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs dark:border-stone-700 dark:bg-stone-800/60"
              >
                {user.name || user.email}
                <button
                  type="button"
                  aria-label={`Stop sharing with ${user.email}`}
                  className="grid size-5 place-items-center rounded-full text-stone-500 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                  disabled={isPending}
                  onClick={() => handleUnshare(user.userId)}
                >
                  <XIcon className="size-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {sharedBy.length > 0 && (
        <div className="mt-5">
          <p className="flex items-center gap-1.5 text-xs font-medium text-stone-500 dark:text-stone-400">
            <UsersIcon className="size-3.5" />
            Shared with you
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {sharedBy.map((user) => (
              <span
                key={user.userId}
                className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs dark:border-stone-700 dark:bg-stone-800/60"
              >
                {user.name || user.email}
              </span>
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
}
