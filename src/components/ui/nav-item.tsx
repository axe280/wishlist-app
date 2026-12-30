"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface NavItemProps {
  icon: string;
  label: string;
  active?: boolean;
  href?: string;
}

export function NavItem({ icon, label, active = false, href }: NavItemProps) {
  const className = cn(
    "flex w-full items-center gap-3 rounded px-3 py-3 text-left text-sm font-medium transition",
    active
      ? "bg-stone-900 text-white dark:bg-amber-100 dark:text-stone-950"
      : "text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800",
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

NavItem.displayName = "NavItem";
