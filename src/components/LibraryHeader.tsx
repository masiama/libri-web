import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { plural } from "#/lib/plural";

const tabClass =
  "font-display text-muted aria-[current=page]:text-ink aria-[current=page]:border-primary flex min-h-11 items-end border-b-4 border-transparent px-0.5 pb-1 text-xl font-extrabold min-[360px]:text-2xl tracking-[-0.6px] whitespace-nowrap lg:text-[2rem]";

type LibraryHeaderProps = {
  active: "books" | "collections";
  count: number | undefined;
  controls?: ReactNode;
};

export const LibraryHeader = ({ active, count, controls }: LibraryHeaderProps) => {
  const long =
    count === undefined
      ? ""
      : active === "books"
        ? plural(count, "book", "books")
        : plural(count, "collection", "collections");

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-4">
      <h1 className="lb-sr-only">My library</h1>
      <nav aria-label="Library sections" className="flex items-end gap-4.5 md:gap-6">
        <Link
          to="/"
          search={{ page: 1, sort: "newest" }}
          activeOptions={{ exact: true, includeSearch: false }}
          className={tabClass}
        >
          My books
        </Link>
        <Link to="/collections" className={tabClass}>
          Collections
        </Link>
      </nav>
      {(count !== undefined || controls) && (
        <div className="flex items-center gap-2.5 lg:ml-auto">
          <output className="lb-chip empty:hidden">{long}</output>
          <div className="ml-auto flex items-center gap-2.5">{controls}</div>
        </div>
      )}
    </div>
  );
};
