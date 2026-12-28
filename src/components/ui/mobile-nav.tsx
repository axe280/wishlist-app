"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface MobileNavProps {
  icon: string;
  label: string;
  active?: boolean;
}

export const MobileNav = React.forwardRef<HTMLButtonElement, MobileNavProps>(({ icon, label, active = false }, ref) => {
  return (
    <button
      ref={ref}
      className={cn(
        "flex flex-col items-center gap-0.5 px-3 py-1 text-xs",
        active ? "font-semibold text-stone-950 dark:text-amber-100" : "text-stone-500 dark:text-stone-400"
      )}
    >
      <span className="text-lg">{icon}</span>{label}
    </button>
  );
});

MobileNav.displayName = "MobileNav";