"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  type?: string;
}

export const Input: React.FC<InputProps> = ({
  type = "text",
  className,
  ...props
}) => {
  return (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 shadow-sm transition-colors placeholder:text-stone-400 focus-visible:border-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/10 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-700 dark:bg-[#1d1b19] dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus-visible:border-amber-100 dark:focus-visible:ring-amber-100/20",
        className,
      )}
      {...props}
    />
  );
};

Input.displayName = "Input";
