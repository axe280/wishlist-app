import { signOut } from "@/auth";

export function SignOutButton() {
  return (
    <form
      action={async () => {
        "use server";
        await signOut();
      }}
      className="flex items-start pt-0.5"
    >
      <button
        type="submit"
        className="inline-flex items-center gap-2 rounded-lg text-xs text-stone-500 hover:text-black transition   dark:text-stone-400 dark:text-white"
      >
        Sign out
      </button>
    </form>
  );
}
