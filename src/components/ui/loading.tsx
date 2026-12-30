import { SparklesIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

export function LoadingIndicator({
  label = "Loading",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex flex-col items-center gap-3", className)}
    >
      <div className="flex items-center gap-2" aria-hidden="true">
        <SparklesIcon className="loader-sparkle size-6" />
        <span className="loader-dot size-1.5 rounded-full bg-current" />
        <span className="loader-dot size-1.5 rounded-full bg-current [animation-delay:150ms]" />
        <span className="loader-dot size-1.5 rounded-full bg-current [animation-delay:300ms]" />
      </div>
      <span className="sr-only">{label}…</span>
    </div>
  );
}

export function LoadingScreen({ label }: { label?: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <LoadingIndicator label={label} className="text-stone-500 dark:text-stone-400" />
    </div>
  );
}
