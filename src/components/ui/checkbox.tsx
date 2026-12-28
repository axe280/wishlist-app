"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
}

export const Checkbox: React.FC<CheckboxProps> = ({ className, ...restProps }) => {
  return (
    <input
      className={cn(
        "w-4 h-4 rounded border border-stone-200 bg-background checked:bg-stone-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 data-checked:checked:w-4 data-checked:checked:h-4 data-checked:checked:rounded data-checked:checked:bg-stone-600 dark:border-stone-700 dark:checked:bg-stone-500",
        className
      )}
      {...restProps}
    />
  );
};

Checkbox.displayName = "Checkbox";