"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface MobileNavProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  href?: string;
  onClick?: () => void;
}

export function MobileNav({
  icon,
  label,
  active = false,
  href,
  onClick,
}: MobileNavProps) {
  const className = cn(
    "flex min-w-0 flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-center text-[12px] leading-4 font-medium tracking-tight transition",
    active
      ? "text-stone-950 dark:text-amber-100"
      : "text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100",
  );

  const content = (
    <>
      <span className="shrink-0">{icon}</span>
      {label}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={className}
        aria-current={active ? "page" : undefined}
      >
        {content}
      </Link>
    );
  }

  return (
    <button type="button" className={className} onClick={onClick}>
      {content}
    </button>
  );
}

MobileNav.displayName = "MobileNav";
