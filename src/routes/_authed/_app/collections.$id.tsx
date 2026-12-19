import { useQueryClient } from "@tanstack/react-query";
import { Navigate, createFileRoute, stripSearchParams, useNavigate } from "@tanstack/react-router";
import clsx from "clsx";
import { useMemo, useRef, useState } from "react";

import { BookTile } from "#/components/BookTile";
import { CollectionActions } from "#/components/CollectionActions";
import { BackNav, Breadcrumb, EmptyCollection, IncludeSwitch } from "#/components/CollectionParts";
import { CoverSkeleton } from "#/components/Loaders";
import { LoadFailed } from "#/components/LoadFailed";
import { NotFound } from "#/components/NotFound";
import { Pager } from "#/components/Pager";
import { SelectButton } from "#/components/SelectButton";
import { SelectedBooks } from "#/components/SelectedBooks";
import { SortMenu } from "#/components/SortMenu";
import { SubCollections } from "#/components/SubCollections";
import {
  useAddMyCollectionBooks,
  useListMyCollectionBooks,
  getListMyBookCollectionsQueryKey,
  useListMyCollections,
  useRemoveMyCollectionBook,
} from "#/generated/api/endpoints";
import { buildTree, pathOf } from "#/lib/collections";
import { parsePage } from "#/lib/page";
import { plural } from "#/lib/plural";
import { useSelection } from "#/lib/selection";
import { showToast } from "#/lib/toast";
import { useCollectionMutations } from "#/lib/useCollectionMutations";

const PAGE_SIZE = 20;

type Sort = "added-desc" | "added-asc" | "title-asc" | "author-asc";
const SORTS: Record<Sort, { label: string; short?: string; api: string }> = {
  "added-desc": {
    label: "Added to collection, newest",
    short: "Added to collection",
    api: "addedToCollection,desc",
  },
  "added-asc": {
    label: "Added to collection, oldest",
    short: "Added to collection",
    api: "addedToCollection,asc",
  },
  "title-asc": { label: "Title A–Z", api: "title,asc" },
  "author-asc": { label: "Author A–Z", api: "author,asc" },
};
const SORT_OPTIONS = (Object.keys(SORTS) as Sort[]).map((key) => ({ key, ...SORTS[key] }));

const parseSort = (value: unknown): Sort =>
  typeof value === "string" && Object.hasOwn(SORTS, value) ? (value as Sort) : "added-desc";

const CollectionPage = () => {
  const { id } = Route.useParams();
  const { page, sort, sub } = Route.useSearch();
  const navigate = useNavigate({ from: "/collections/$id" });
  const collectionId = Number(id);
  const lists = useListMyCollections({ query: { retry: 2 } });
  const tree = useMemo(() => lists.data && buildTree(lists.data), [lists.data]);
  const node = tree?.byId.get(collectionId);
  const books = useListMyCollectionBooks(
    collectionId,
    { includeSub: sub, page: page - 1, size: PAGE_SIZE, sort: [SORTS[sort].api] },
    { query: { retry: 2, enabled: node !== undefined } },
  );
  const selection = useSelection();
  const removeBook = useRemoveMyCollectionBook();
  const addBooks = useAddMyCollectionBooks();
  const queryClient = useQueryClient();
  const { refresh: refreshCollections } = useCollectionMutations();
  const refresh = (isbns: string[]) => {
    void refreshCollections();
    for (const isbn of isbns)
      void queryClient.invalidateQueries({ queryKey: getListMyBookCollectionsQueryKey(isbn) });
  };
  const retried = useRef(false);
  const focusAfterRetry = (el: HTMLButtonElement | null) => {
    if (!el || !retried.current) return;
    retried.current = false;
    el.focus();
  };

  const [lastMeta, setLastMeta] = useState(books.data?.page);
  if (books.data?.page && lastMeta !== books.data.page) setLastMeta(books.data.page);

  if (tree && !node) return <NotFound />;

  const removePicked = async () => {
    const isbns = selection.picked.map((b) => b.isbn);
    const results = await Promise.allSettled(
      isbns.map((isbn) => removeBook.mutateAsync({ id: collectionId, params: { isbn } })),
    );
    const done = isbns.filter((_, i) => results[i].status === "fulfilled");
    const failedCount = isbns.length - done.length;
    done.forEach(selection.remove);
    refresh(isbns);
    if (done.length === 0) {
      showToast("Couldn’t remove the books. Try again in a moment.", { error: true });
      return;
    }
    showToast(
      failedCount === 0
        ? `${plural(done.length, "book", "books")} removed from ${node?.name}`
        : `${done.length} removed, ${failedCount} failed. Try again for the rest.`,
      {
        error: failedCount > 0,
        action: {
          label: "Undo",
          run: () => {
            addBooks
              .mutateAsync({ id: collectionId, data: { isbns: done } })
              .catch(() =>
                showToast("Couldn’t undo. Add the books again from the picker.", { error: true }),
              )
              .finally(() => refresh(isbns));
          },
        },
      },
    );
  };

  const failed = (lists.isError && !lists.data) || (books.isError && !books.data);
  const booksLoading = books.isFetching && !books.data;
  const pageMeta = books.data?.page ?? lastMeta;
  const lastPage = Math.max(1, pageMeta?.totalPages ?? 1);
  const total = books.data?.page?.totalElements;

  if (books.data && page > lastPage)
    return (
      <Navigate
        to="/collections/$id"
        params={{ id }}
        search={{ page: lastPage, sort, sub }}
        replace
      />
    );

  const gridSkeleton = (
    <div className="lb-grid" aria-busy="true">
      {Array.from({ length: PAGE_SIZE }, (_, i) => (
        <CoverSkeleton key={i} />
      ))}
    </div>
  );

  return (
    <main
      className={clsx(
        "lg:px-column flex flex-col gap-4 px-5 pt-5 md:gap-6 md:px-8 md:pt-7 lg:pt-8",
        selection.selecting ? "pb-28" : "pb-8 md:pb-10 lg:pb-16",
      )}
    >
      {failed ? (
        <>
          <BackNav />
          <div role="alert" className="lb-state">
            <LoadFailed
              title="This collection didn’t load"
              buttonRef={focusAfterRetry}
              onRetry={() => {
                retried.current = true;
                void lists.refetch();
                void books.refetch();
              }}
            />
          </div>
        </>
      ) : !node || !tree ? (
        <div aria-busy="true" className="contents">
          <BackNav />
          <div className="flex items-center gap-3">
            <div className="bg-surface-2 h-7 w-55 rounded-md" />
            <div className="pointer-events-none ml-auto">
              <SortMenu options={SORT_OPTIONS} value={sort} loading onChange={() => {}} />
            </div>
          </div>
          {gridSkeleton}
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-2.5">
            <Breadcrumb path={pathOf(tree, collectionId)} />
            <div className="flex items-start gap-2.5 md:items-center md:gap-4">
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                <h1
                  className={clsx(
                    "font-display m-0 font-extrabold tracking-[-0.6px] wrap-break-word",
                    node.name.length > 40
                      ? "text-[1.25rem] md:text-[1.5rem] lg:text-[1.625rem]"
                      : "text-[1.625rem] md:text-[1.875rem] lg:text-[2rem]",
                  )}
                >
                  {node.name}
                </h1>
                <output className="lb-chip empty:hidden">
                  {total === undefined || booksLoading ? "" : plural(total, "book", "books")}
                </output>
              </div>
              <div className="ml-auto flex gap-2.5">
                {(selection.selecting || total !== 0) && (
                  <SelectButton
                    selecting={selection.selecting}
                    onStart={selection.start}
                    onDone={selection.done}
                  />
                )}
                {total !== 0 && (
                  <SortMenu
                    options={SORT_OPTIONS}
                    value={sort}
                    loading={booksLoading}
                    onChange={(key) =>
                      void navigate({ search: (prev) => ({ ...prev, sort: key, page: 1 }) })
                    }
                  />
                )}
                <CollectionActions node={node} tree={tree} />
              </div>
            </div>
          </div>
          {node.children.length > 0 && (
            <div className="flex flex-col gap-1 md:flex-row md:items-start md:gap-4">
              <SubCollections key={collectionId} items={node.children} />
              <IncludeSwitch
                on={sub}
                onToggle={() =>
                  void navigate({ search: (prev) => ({ ...prev, sub: !sub, page: 1 }) })
                }
              />
            </div>
          )}
          {total === 0 ? (
            <EmptyCollection onlyDirect={!sub && node.children.length > 0} />
          ) : (
            <>
              {booksLoading ? (
                gridSkeleton
              ) : (
                <div className="lb-grid">
                  {books.data?.content?.map((book, _, all) => (
                    <BookTile
                      key={book.isbn}
                      book={book}
                      select={
                        selection.selecting
                          ? {
                              picked: selection.isPicked(book.isbn),
                              onToggle: (shift) => selection.click(book, all, shift),
                            }
                          : undefined
                      }
                    />
                  ))}
                </div>
              )}
              <Pager
                page={page}
                loading={booksLoading}
                totalPages={lastPage}
                totalItems={pageMeta?.totalElements ?? 0}
                pageSize={PAGE_SIZE}
                linkFor={(n) => ({
                  to: "/collections/$id",
                  params: { id },
                  search: (prev) => ({ ...prev, page: n }),
                })}
              />
            </>
          )}
        </>
      )}
      {selection.selecting && (
        <SelectedBooks
          books={selection.picked}
          onRemove={selection.remove}
          onClear={selection.clear}
          onRemoveFromCollection={() => void removePicked()}
        />
      )}
    </main>
  );
};

export const Route = createFileRoute("/_authed/_app/collections/$id")({
  validateSearch: (search: Record<string, unknown>) => ({
    page: parsePage(search.page),
    sort: parseSort(search.sort),
    sub: search.sub !== false && search.sub !== "false",
  }),
  search: { middlewares: [stripSearchParams({ page: 1, sort: "added-desc", sub: true })] },
  component: () => <CollectionPage key={Route.useParams().id} />,
});
