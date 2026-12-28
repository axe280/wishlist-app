export type Category = "Me" | "Children" | "Wife";

export interface Wish {
  id: number;
  title: string;
  description: string;
  price: string;
  categories: Category[];
  image: string;
  purchased: boolean;
}