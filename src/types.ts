export const CATEGORY_COLORS = [
  "violet",
  "sky",
  "rose",
  "amber",
  "emerald",
] as const;

export type CategoryColor = (typeof CATEGORY_COLORS)[number];

export type WishCategory = {
  id: string;
  name: string;
  color: CategoryColor;
};
