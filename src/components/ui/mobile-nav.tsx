"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface MobileNavProps {
  icon: string;
  label: string;
  active?: boolean;
  href?: string;
}

export function MobileNav({
  icon,
  label,
  active = false,
  href,
}: MobileNavProps) {
  const className = cn(
    "flex flex-col items-center gap-0.5 px-3 py-1 text-xs",
    active
      ? "font-semibold text-stone-950 dark:text-amber-100"
      : "text-stone-500 dark:text-stone-400",
  );

  if (href) {
    return (
      <Link href={href} className={className}>
        <span className="text-lg">{icon}</span>
        {label}
      </Link>
    );
  }

  return (
    <button className={className}>
      <span className="text-lg">{icon}</span>
      {label}
    </button>
  );
}

MobileNav.displayName = "MobileNav";
