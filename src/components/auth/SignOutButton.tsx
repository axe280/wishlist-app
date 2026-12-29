import { signOut } from "@/auth";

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
        className="text-sm text-stone-500 hover:text-stone-900"
      >
        Sign out
      </button>
    </form>
  );
}
