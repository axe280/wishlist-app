import { signOut } from "@/auth";
import { LogOutIcon } from "@/components/ui/icons";

export function SignOutButton() {
  return (
    <form
      action={async () => {
        "use server";
        await signOut();
      }}
    >
      <button
        type="submit"
        className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
      >
        <LogOutIcon className="size-4" />
        Sign out
      </button>
    </form>
  );
}
