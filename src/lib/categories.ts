import type { CSSProperties } from "react";
import type { CategoryColor } from "@/types";

export const DEFAULT_CATEGORY_COLOR = "violet";

export const CATEGORY_COLOR_OPTIONS = [
  { value: "red", label: "Red", hex: "#ef4444" },
  { value: "orange", label: "Orange", hex: "#f97316" },
  { value: "amber", label: "Amber", hex: "#f59e0b" },
  { value: "yellow", label: "Yellow", hex: "#eab308" },
  { value: "lime", label: "Lime", hex: "#84cc16" },
  { value: "green", label: "Green", hex: "#22c55e" },
  { value: "emerald", label: "Emerald", hex: "#10b981" },
  { value: "teal", label: "Teal", hex: "#14b8a6" },
  { value: "cyan", label: "Cyan", hex: "#06b6d4" },
  { value: "sky", label: "Sky", hex: "#0ea5e9" },
  { value: "blue", label: "Blue", hex: "#3b82f6" },
  { value: "indigo", label: "Indigo", hex: "#6366f1" },
  { value: "violet", label: "Violet", hex: "#8b5cf6" },
  { value: "purple", label: "Purple", hex: "#a855f7" },
  { value: "fuchsia", label: "Fuchsia", hex: "#d946ef" },
  { value: "pink", label: "Pink", hex: "#ec4899" },
  { value: "rose", label: "Rose", hex: "#f43f5e" },
  { value: "stone", label: "Stone", hex: "#78716c" },
] as const;

export type PresetCategoryColor = (typeof CATEGORY_COLOR_OPTIONS)[number]["value"];

const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}$/i;
const SHORT_HEX_COLOR_PATTERN = /^#[0-9a-f]{3}$/i;

const presetColors = new Map<string, string>(
  CATEGORY_COLOR_OPTIONS.map((option) => [option.value, option.hex]),
);

export function normalizeCategoryColor(value: string): string | null {
  const trimmed = value.trim().toLowerCase();

  if (presetColors.has(trimmed)) {
    return trimmed;
  }

  if (HEX_COLOR_PATTERN.test(trimmed)) {
    return trimmed;
  }

  if (SHORT_HEX_COLOR_PATTERN.test(trimmed)) {
    return `#${trimmed
      .slice(1)
      .split("")
      .map((char) => char + char)
      .join("")}`;
  }

  return null;
}

export function categoryColorHex(color: CategoryColor): string {
  const preset = presetColors.get(color);

  if (preset) {
    return preset;
  }

  const normalized = normalizeCategoryColor(color);

  return normalized?.startsWith("#") ? normalized : "#8b5cf6";
}

export function categoryColorStyle(color: CategoryColor): CSSProperties {
  return { "--category-color": categoryColorHex(color) } as CSSProperties;
}
