import { Link } from "@tanstack/react-router";

import { Cover } from "#/components/Cover";
import { ChevronRight } from "#/components/icons";
import { getGetImageUrl, useListMyCollectionBooks } from "#/generated/api/endpoints";
import { COLLECTION_SEARCH, type CollectionNode } from "#/lib/collections";

const PREVIEW = 5;
const SHAPE = "w-12.5 min-w-0 shrink aspect-[1/1.48] md:w-14 lg:w-19 rounded-[2px_6px_6px_2px]";
const CARD = "bg-surface flex min-w-0 flex-col gap-3.5 rounded-[22px] px-5 pt-4.5 pb-5 shadow-md";
const LAST = "max-lg:hidden";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const SkeletonCovers = () =>
  Array.from({ length: PREVIEW }, (_, i) => (
    <div key={i} className={`lb-skeleton ${SHAPE} ${i === PREVIEW - 1 ? LAST : ""}`} />
  ));

const MoreTile = ({ id, count, className }: { id: number; count: number; className: string }) =>
  count > 0 && (
    <Link
      to="/collections/$id"
      params={{ id: String(id) }}
      search={COLLECTION_SEARCH}
      tabIndex={-1}
      className={`${SHAPE} bg-surface-2 text-primary-ink flex items-center justify-center text-sm font-bold shadow-[inset_0_0_0_1px_var(--line)] ${className}`}
    >
      +{count}
    </Link>
  );

export const BoxSkeleton = () => (
  <div aria-hidden="true" className={CARD}>
    <div className="flex min-h-11 flex-col justify-center gap-2.5">
      <div className="lb-skeleton-text h-3.5 w-2/5" />
      <div className="lb-skeleton-text w-[55%]" />
    </div>
    <div className="flex gap-2 lg:gap-2.5">
      <SkeletonCovers />
    </div>
  </div>
);

export const CollectionBox = ({ node, inside }: { node: CollectionNode; inside: number }) => {
  const { data, isPending, isSuccess } = useListMyCollectionBooks(
    node.id,
    { includeSub: true, size: PREVIEW, sort: ["addedToCollection,desc"] },
    { query: { enabled: node.totalCount > 0 } },
  );
  const books = data?.content?.slice(0, PREVIEW) ?? [];
  const total = data?.page?.totalElements ?? 0;

  return (
    <section aria-labelledby={`collection-${node.id}`} className={CARD}>
      <Link
        to="/collections/$id"
        params={{ id: String(node.id) }}
        search={COLLECTION_SEARCH}
        className="text-ink flex min-h-11 items-center gap-2.5"
      >
        <span className="min-w-0 flex-1">
          <h2
            id={`collection-${node.id}`}
            className="font-display m-0 text-lg font-semibold wrap-break-word"
          >
            {node.name}
          </h2>
          <span className="text-muted mt-1 block text-[0.8125rem]">
            {plural(node.totalCount, "book", "books")}
            {inside > 0 && ` · ${plural(inside, "collection", "collections")} inside`}
          </span>
        </span>
        <ChevronRight size={20} className="text-muted shrink-0" aria-hidden />
      </Link>
      {node.totalCount > 0 && (isPending || isSuccess) && (
        <div aria-hidden="true" className="flex gap-2 lg:gap-2.5">
          {isSuccess ? (
            <>
              {books.map((book, i) => (
                <Cover
                  key={book.isbn}
                  isbn={book.isbn}
                  title={book.title}
                  authors={book.authors}
                  src={getGetImageUrl(book.isbn, { side: "front" })}
                  className={`${SHAPE} ${i === PREVIEW - 1 ? LAST : ""}`}
                />
              ))}
              <MoreTile id={node.id} count={total - (PREVIEW - 1)} className="lg:hidden" />
              <MoreTile id={node.id} count={total - PREVIEW} className={LAST} />
            </>
          ) : (
            <SkeletonCovers />
          )}
        </div>
      )}
    </section>
  );
};
