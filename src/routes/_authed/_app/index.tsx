import {
  Link,
  Navigate,
  createFileRoute,
  stripSearchParams,
  useNavigate,
} from "@tanstack/react-router";
import clsx from "clsx";
import { useRef, useState } from "react";

import { Cover } from "#/components/Cover";
import { ConfusedDino } from "#/components/Dino";
import { ArrowDownUp, Check, ChevronDown, ScanIcon } from "#/components/icons";
import { CoverSkeleton } from "#/components/Loaders";
import { LoadFailed } from "#/components/LoadFailed";
import { Logo } from "#/components/Logo";
import { Pager } from "#/components/Pager";
import { Popup } from "#/components/Popup";
import { getGetImageUrl, useListMyBooks, useSearchBooks } from "#/generated/api/endpoints";
import { formatAuthors } from "#/lib/cover";
import { textLang } from "#/lib/lang";
import { parsePage, parseQuery } from "#/lib/page";

const PAGE_SIZE = 20;
const SEARCH_LIMIT = 10;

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

const NoResults = ({ q }: { q: string }) => (
  <div className="flex flex-col items-center gap-3 px-2 pt-8 text-center md:pt-16">
    <ConfusedDino />
    <h2 className="font-display m-0 max-w-140 text-[1.1875rem] leading-[1.3] font-extrabold wrap-anywhere md:text-2xl">
      No books match “{q}”
    </h2>
    <p className="lb-muted m-0 max-w-75 text-[0.9375rem] md:max-w-90 md:text-base">
      Check the spelling, or try just the author’s surname. Got the book in hand? Scan its barcode
      instead.
    </p>
    <Link to="/scan" className="lb-btn lb-btn--soft mt-2 px-6">
      <ScanIcon size={20} />
      Scan a book
    </Link>
  </div>
);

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

const SortMenu = ({ sort, loading }: { sort: Sort; loading: boolean }) => {
  const navigate = useNavigate({ from: "/" });

  return (
    <div className="ml-auto">
      <Popup
        label="Sort by"
        buttonLabel={`Sort: ${SORTS[sort].label}`}
        buttonClassName="bg-surface text-ink grid size-(--tap) cursor-pointer place-items-center rounded-full border-0 shadow-[inset_0_0_0_1.5px_var(--field-line)] aria-disabled:cursor-not-allowed aria-disabled:opacity-50 md:flex md:w-auto md:gap-2 md:px-3.5 md:text-sm md:font-semibold"
        buttonContent={
          <>
            <ArrowDownUp size={20} className="md:size-4.5" aria-hidden />
            <span className="max-md:hidden">{SORTS[sort].label}</span>
            <ChevronDown size={16} strokeWidth={2.2} className="max-md:hidden" aria-hidden />
          </>
        }
        disabled={loading}
        menuClassName="top-[calc(100%+8px)] w-60 rounded-[20px] border-0 p-2 shadow-md"
      >
        {({ wide, close }) => (
          <>
            {!wide && (
              <h2 className="font-display m-0 px-1 pt-2.5 pb-2 text-base font-semibold">Sort by</h2>
            )}
            {(Object.keys(SORTS) as Sort[]).map((key) => (
              <button
                key={key}
                type="button"
                role={wide ? "menuitemradio" : undefined}
                aria-checked={wide ? key === sort : undefined}
                aria-current={!wide && key === sort ? "true" : undefined}
                tabIndex={wide ? -1 : undefined}
                className={clsx(
                  "lb-menu__item my-px flex items-center gap-2.5 rounded-[14px] px-4 md:min-h-11",
                  key === sort ? "bg-primary-soft text-primary-ink font-bold" : "font-medium",
                )}
                onClick={() => {
                  close();
                  if (key !== sort)
                    void navigate({ search: (prev) => ({ ...prev, sort: key, page: 1 }) });
                }}
              >
                <span className="flex-1">{SORTS[key].label}</span>
                {key === sort && <Check size={18} strokeWidth={3} aria-hidden />}
              </button>
            ))}
          </>
        )}
      </Popup>
    </div>
  );
};

const Library = () => {
  const { page, q, sort } = Route.useSearch();
  const mine = useListMyBooks(
    { page: page - 1, size: PAGE_SIZE, sort: [SORTS[sort].api] },
    { query: { enabled: !q, retry: 2 } },
  );
  const search = useSearchBooks({ q }, { query: { enabled: !!q, retry: 2 } });
  const { data, isFetching, isError, refetch } = q ? search : mine;
  const books = q ? search.data?.map(({ book }) => book) : mine.data?.content;
  const isLoading = isFetching && !data;
  const retried = useRef(false);
  const focusAfterRetry = (el: HTMLButtonElement | null) => {
    if (!el || !retried.current) return;
    retried.current = false;
    el.focus();
  };
  const [lastMeta, setLastMeta] = useState(mine.data?.page);
  if (mine.data?.page && lastMeta !== mine.data.page) setLastMeta(mine.data.page);
  const pageMeta = q ? undefined : (mine.data?.page ?? lastMeta);
  const total = q ? books?.length : pageMeta?.totalElements;
  const lastPage = pageMeta && Math.max(1, pageMeta.totalPages ?? 1);

  if (lastPage && page > lastPage)
    return <Navigate to="/" search={{ page: lastPage, q, sort }} replace />;

  return (
    <main className="lg:px-column flex flex-col gap-4 px-5 pt-5 pb-8 md:gap-6 md:px-8 md:pt-7 md:pb-10 lg:pt-8 lg:pb-16">
      <div className="flex flex-wrap items-center gap-2.5 md:gap-3">
        <h1 className="lb-title md:text-[1.875rem] lg:text-[2rem]">My library</h1>
        <output className="lb-chip empty:hidden">
          {!isLoading &&
            total !== undefined &&
            `${total}${q && total === SEARCH_LIMIT ? "+" : ""} ${q ? "results" : "books"}`}
        </output>
        {!q && !(isError && !data) && books?.length !== 0 && (
          <SortMenu sort={sort} loading={isLoading} />
        )}
      </div>
      {isError && !data ? (
        <div role="alert" className="lb-state">
          <LoadFailed
            title={q ? "The search didn’t work" : "Your library didn’t load"}
            buttonRef={focusAfterRetry}
            onRetry={() => {
              retried.current = true;
              void refetch();
            }}
          />
        </div>
      ) : books?.length === 0 ? (
        q ? (
          <NoResults q={q} />
        ) : (
          <EmptyLibrary />
        )
      ) : (
        <>
          <div className="lb-grid" aria-busy={isLoading}>
            {isLoading
              ? Array.from({ length: PAGE_SIZE }, (_, i) => <CoverSkeleton key={i} />)
              : books?.map((book) => (
                  <Link
                    key={book.isbn}
                    to="/books/$isbn"
                    params={{ isbn: book.isbn }}
                    state={{ libraryPage: page, libraryQuery: q, librarySort: sort }}
                    className="lb-book"
                  >
                    <Cover
                      isbn={book.isbn}
                      title={book.title}
                      authors={book.authors}
                      src={getGetImageUrl(book.isbn, { side: "front" })}
                      width={107}
                      className="w-full"
                    />
                    <div className="lb-book__title" lang={textLang(book.title)}>
                      {book.title}
                    </div>
                    <div className="lb-book__author" lang={textLang(book.authors.join(" "))}>
                      {formatAuthors(book.authors)}
                    </div>
                  </Link>
                ))}
          </div>
          {!q && (lastPage || isLoading) && (
            <Pager
              page={page}
              loading={isLoading}
              totalPages={lastPage}
              totalItems={pageMeta?.totalElements ?? 0}
              pageSize={PAGE_SIZE}
            />
          )}
        </>
      )}
    </main>
  );
};

export const Route = createFileRoute("/_authed/_app/")({
  validateSearch: (search: Record<string, unknown>) => ({
    page: parsePage(search.page),
    q: parseQuery(search.q),
    sort: parseSort(search.sort),
  }),
  search: { middlewares: [stripSearchParams({ page: 1, q: "", sort: "newest" })] },
  component: Library,
});
