import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/icons";

type PaginationProps = {
  currentPage: number;
  totalPages: number;
  getPageHref: (page: number) => string;
};

const baseClass =
  "inline-flex h-9 min-w-9 items-center justify-center rounded border px-3 text-sm font-medium transition";
const inactiveClass =
  "border-stone-200 bg-white text-stone-700 hover:border-stone-400 dark:border-stone-700 dark:bg-[#1d1b19] dark:text-stone-200";
const activeClass =
  "border-stone-900 bg-stone-900 text-white dark:border-amber-100 dark:bg-amber-100 dark:text-stone-950";
const disabledClass =
  "cursor-not-allowed border-stone-200 bg-white text-stone-300 dark:border-stone-800 dark:bg-[#1d1b19] dark:text-stone-600";

function getPageItems(currentPage: number, totalPages: number) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set<number>([1, totalPages, currentPage]);

  for (let offset = 1; offset <= 1; offset += 1) {
    if (currentPage - offset > 1) pages.add(currentPage - offset);
    if (currentPage + offset < totalPages) pages.add(currentPage + offset);
  }

  const sorted = [...pages].sort((a, b) => a - b);
  const items: (number | "ellipsis")[] = [];

  for (const page of sorted) {
    const previous = items[items.length - 1];

    if (typeof previous === "number" && page - previous > 1) {
      items.push("ellipsis");
    }

    items.push(page);
  }

  return items;
}

export function Pagination({
  currentPage,
  totalPages,
  getPageHref,
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const pageItems = getPageItems(currentPage, totalPages);

  return (
    <nav
      aria-label="Pagination"
      className="mt-9 flex flex-wrap items-center justify-center gap-2"
    >
      {currentPage > 1 ? (
        <Link
          href={getPageHref(currentPage - 1)}
          className={`${baseClass} ${inactiveClass} gap-1`}
        >
          <ChevronLeftIcon className="h-4 w-4" />
        </Link>
      ) : (
        <span
          className={`${baseClass} ${disabledClass} gap-1`}
          aria-disabled="true"
        >
          <ChevronLeftIcon className="h-4 w-4" />
        </span>
      )}

      {pageItems.map((item, index) =>
        item === "ellipsis" ? (
          <span
            key={`ellipsis-${index}`}
            className="px-1 text-sm text-stone-500 dark:text-stone-400"
          >
            …
          </span>
        ) : (
          <Link
            key={item}
            href={getPageHref(item)}
            aria-current={item === currentPage ? "page" : undefined}
            className={`${baseClass} ${
              item === currentPage ? activeClass : inactiveClass
            }`}
          >
            {item}
          </Link>
        ),
      )}

      {currentPage < totalPages ? (
        <Link
          href={getPageHref(currentPage + 1)}
          className={`${baseClass} ${inactiveClass} gap-1`}
        >
          <ChevronRightIcon className="h-4 w-4" />
        </Link>
      ) : (
        <span
          className={`${baseClass} ${disabledClass} gap-1`}
          aria-disabled="true"
        >
          <ChevronRightIcon className="h-4 w-4" />
        </span>
      )}
    </nav>
  );
}
