import {
  Link,
  Navigate,
  createFileRoute,
  stripSearchParams,
  useNavigate,
} from "@tanstack/react-router";
import clsx from "clsx";
import { useRef, useState } from "react";

import { BookTile } from "#/components/BookTile";
import { FolderX, ScanIcon } from "#/components/icons";
import { LibraryHeader } from "#/components/LibraryHeader";
import { CoverSkeleton } from "#/components/Loaders";
import { LoadFailed } from "#/components/LoadFailed";
import { Logo } from "#/components/Logo";
import { Pager } from "#/components/Pager";
import { SelectButton } from "#/components/SelectButton";
import { SelectedBooks } from "#/components/SelectedBooks";
import { SortMenu } from "#/components/SortMenu";
import { useListMyBooks } from "#/generated/api/endpoints";
import { parsePage } from "#/lib/page";
import { useSelection } from "#/lib/selection";

const PAGE_SIZE = 20;

const SORTS = {
  newest: { label: "Newest added", api: "addedAt,desc" },
  oldest: { label: "Oldest added", api: "addedAt,asc" },
  "title-asc": { label: "Title A–Z", api: "title,asc" },
  "title-desc": { label: "Title Z–A", api: "title,desc" },
  "author-asc": { label: "Author A–Z", api: "author,asc" },
  "author-desc": { label: "Author Z–A", api: "author,desc" },
};
export type Sort = keyof typeof SORTS;

const parseSort = (value: unknown): Sort =>
  typeof value === "string" && Object.hasOwn(SORTS, value) ? (value as Sort) : "newest";

const EmptyLibrary = () => (
  <div className="flex flex-col items-center gap-3.5 px-2 pt-10 pb-2 text-center md:gap-4 md:pt-16 md:pb-6">
    <Logo strokeWidth={30} className="my-2 h-auto w-25.5 md:w-30" />
    <h2 className="font-display m-0 text-[1.375rem] leading-[1.2] font-extrabold md:text-[1.625rem]">
      Your library is empty
    </h2>
    <p className="lb-muted m-0 max-w-75 text-base leading-normal md:max-w-105 md:text-[1.0625rem]">
      Scan a barcode to add a book. You can also find one with the search above and add it from its
      page.
    </p>
    <Link
      to="/scan"
      className="lb-btn lb-btn--frog mt-1.5 min-h-13 self-stretch md:mt-2 md:self-center md:pr-7 md:pl-5.5"
    >
      <ScanIcon size={22} />
      Scan your first book
    </Link>
  </div>
);

const SORT_OPTIONS = (Object.keys(SORTS) as Sort[]).map((key) => ({
  key,
  label: SORTS[key].label,
}));

const Library = () => {
  const { page, sort, unsorted } = Route.useSearch();
  const navigate = useNavigate({ from: "/" });
  const { data, isFetching, isError, refetch } = useListMyBooks(
    { page: page - 1, size: PAGE_SIZE, sort: [SORTS[sort].api], unsorted },
    { query: { retry: 2 } },
  );
  const books = data?.content;
  const selection = useSelection();
  const isLoading = isFetching && !data;
  const retried = useRef(false);
  const focusAfterRetry = (el: HTMLButtonElement | null) => {
    if (!el || !retried.current) return;
    retried.current = false;
    el.focus();
  };
  const [lastMeta, setLastMeta] = useState(data?.page);
  if (data?.page && lastMeta !== data.page) setLastMeta(data.page);
  const pageMeta = data?.page ?? lastMeta;
  const total = pageMeta?.totalElements;
  const lastPage = pageMeta && Math.max(1, pageMeta.totalPages ?? 1);

  if (data && lastPage && page > lastPage)
    return <Navigate to="/" search={{ page: lastPage, sort, unsorted }} replace />;

  return (
    <main
      className={clsx(
        "lg:px-column flex flex-col gap-4 px-5 pt-5 md:gap-6 md:px-8 md:pt-7 lg:pt-8",
        selection.selecting ? "pb-28" : "pb-8 md:pb-10 lg:pb-16",
      )}
    >
      <LibraryHeader
        active="books"
        count={isLoading ? undefined : total}
        controls={
          !(isError && !data) && (
            <>
              {(selection.selecting || books?.length !== 0) && (
                <SelectButton
                  selecting={selection.selecting}
                  onStart={selection.start}
                  onDone={selection.done}
                />
              )}
              {(unsorted || books?.length !== 0) && (
                <button
                  type="button"
                  aria-pressed={!!unsorted}
                  aria-label="Not in any collection"
                  className="bg-surface text-ink aria-pressed:bg-primary-soft aria-pressed:text-primary-ink grid size-(--tap) cursor-pointer place-items-center rounded-full border-0 shadow-[inset_0_0_0_1.5px_var(--field-line)] aria-pressed:shadow-none md:flex md:w-auto md:gap-2 md:px-3.5 md:text-sm md:font-semibold"
                  onClick={() =>
                    void navigate({
                      search: (prev) => ({
                        ...prev,
                        unsorted: unsorted ? undefined : true,
                        page: 1,
                      }),
                    })
                  }
                >
                  <FolderX size={20} className="md:size-4.5" aria-hidden />
                  <span className="max-md:hidden">Not in any collection</span>
                </button>
              )}
              {books?.length !== 0 && (
                <SortMenu
                  options={SORT_OPTIONS}
                  value={sort}
                  loading={isLoading}
                  onChange={(key) =>
                    void navigate({ search: (prev) => ({ ...prev, sort: key, page: 1 }) })
                  }
                />
              )}
            </>
          )
        }
      />
      {isError && !data ? (
        <div role="alert" className="lb-state">
          <LoadFailed
            title="Your library didn’t load"
            buttonRef={focusAfterRetry}
            onRetry={() => {
              retried.current = true;
              void refetch();
            }}
          />
        </div>
      ) : books?.length === 0 ? (
        unsorted ? (
          <p className="lb-muted m-0 py-10 text-center text-base">Every book is in a collection.</p>
        ) : (
          <EmptyLibrary />
        )
      ) : (
        <>
          <div className="lb-grid" aria-busy={isLoading}>
            {isLoading
              ? Array.from({ length: PAGE_SIZE }, (_, i) => <CoverSkeleton key={i} />)
              : books?.map((book) => (
                  <BookTile
                    key={book.isbn}
                    book={book}
                    select={
                      selection.selecting
                        ? {
                            picked: selection.isPicked(book.isbn),
                            onToggle: (shift) => selection.click(book, books, shift),
                          }
                        : undefined
                    }
                    state={{ libraryPage: page, librarySort: sort, libraryUnsorted: unsorted }}
                  />
                ))}
          </div>
          {(lastPage || isLoading) && (
            <Pager
              page={page}
              loading={isLoading}
              totalPages={lastPage}
              totalItems={pageMeta?.totalElements ?? 0}
              pageSize={PAGE_SIZE}
              linkFor={(n) => ({ to: "/", search: (prev) => ({ ...prev, page: n }) })}
            />
          )}
        </>
      )}
      {selection.selecting && (
        <SelectedBooks
          books={selection.picked}
          onRemove={selection.remove}
          onClear={selection.clear}
        />
      )}
    </main>
  );
};

export const Route = createFileRoute("/_authed/_app/")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { page: number; sort: Sort; unsorted?: true } => ({
    page: parsePage(search.page),
    sort: parseSort(search.sort),
    unsorted: search.unsorted === true || search.unsorted === "true" ? (true as const) : undefined,
  }),
  search: { middlewares: [stripSearchParams({ page: 1, sort: "newest" })] },
  component: Library,
});
