"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  type?: string;
}

export const Input: React.FC<InputProps> = ({
  type = "text",
  ...props
}) => {
  return (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full rounded-md border border-stone-200 bg-white px-3 py-2 text-sm ring-offset-background placeholder:text-stone-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-disabled disabled:opacity-50 dark:bg-[#1d1b19] dark:border-stone-700 dark:placeholder:text-stone-400 dark:text-stone-100",
        props.className
      )}
      {...props}
    />
  );
};

Input.displayName = "Input";