export type Category = "Me" | "Children" | "Wife";

export interface Wish {
  id: string;
  title: string;
  description: string;
  price: string;
  categories: Category[];
  image: string;
  status: "active" | "purchased" | "archived";
  purchased: boolean;
}