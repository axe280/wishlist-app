import type { CategoryColor } from "@/types";

export const CATEGORY_COLOR_OPTIONS: {
  value: CategoryColor;
  label: string;
  swatch: string;
}[] = [
  { value: "violet", label: "Violet", swatch: "bg-violet-500" },
  { value: "sky", label: "Sky", swatch: "bg-sky-500" },
  { value: "rose", label: "Rose", swatch: "bg-rose-500" },
  { value: "amber", label: "Amber", swatch: "bg-amber-500" },
  { value: "emerald", label: "Emerald", swatch: "bg-emerald-500" },
];

export const categoryChipClass: Record<CategoryColor, string> = {
  violet:
    "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-200",
  sky: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-200",
  rose: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-200",
  amber: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
  emerald:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-200",
};

export const categoryDotClass: Record<CategoryColor, string> = {
  violet: "bg-violet-500",
  sky: "bg-sky-500",
  rose: "bg-rose-500",
  amber: "bg-amber-500",
  emerald: "bg-emerald-500",
};

export function isCategoryColor(value: string): value is CategoryColor {
  return CATEGORY_COLOR_OPTIONS.some((option) => option.value === value);
}
