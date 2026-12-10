import clsx from "clsx";
import { useRef } from "react";

import { BookTile } from "#/components/BookTile";
import { ChevronLeft, Search } from "#/components/icons";
import { CoverSkeleton } from "#/components/Loaders";
import { LoadFailed } from "#/components/LoadFailed";

import { FindAnyBook, NoBooks, SearchBox } from "./states";
import { useCatalogueSearch } from "./useCatalogueSearch";

export const SearchSheet = ({ className }: { className?: string }) => {
  const search = useCatalogueSearch();
  const { status, results } = search;
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const close = () => dialog.current?.close();

  return (
    <>
      <button
        type="button"
        aria-label="Search"
        aria-haspopup="dialog"
        className={clsx(
          "bg-surface text-ink grid size-(--tap) cursor-pointer place-items-center rounded-full border-0 shadow-[inset_0_0_0_1.5px_var(--field-line)]",
          className,
        )}
        onClick={() => {
          dialog.current?.showModal();
          input.current?.focus();
        }}
      >
        <Search size={22} aria-hidden />
      </button>
      <dialog ref={dialog} aria-label="Search the catalogue" className="lb-search-sheet">
        <div className="border-line sticky top-0 z-10 flex h-(--header-h) items-center gap-1.5 border-b bg-(--header-bg) px-3">
          <button
            type="button"
            aria-label="Close search"
            className="text-ink grid size-(--tap) shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent"
            onClick={close}
          >
            <ChevronLeft size={24} aria-hidden />
          </button>
          <SearchBox
            ref={input}
            value={search.draft}
            placeholder="Search the whole catalogue"
            aria-label="Search the whole catalogue"
            className="min-w-0 flex-1"
            onChange={(e) => search.type(e.target.value)}
            onClear={() => {
              search.type("");
              input.current?.focus();
            }}
          />
        </div>
        <output
          className={
            status === "loading" || status === "results"
              ? "text-muted px-5 pt-3 pb-1 text-[0.8125rem] font-semibold"
              : "lb-sr-only"
          }
        >
          {search.label}
        </output>
        {status === "empty" && <FindAnyBook />}
        {status === "none" && <NoBooks q={search.draft.trim()} />}
        {status === "failed" && (
          <div role="alert" className="lb-state">
            <LoadFailed
              title="The search didn’t work"
              onRetry={() => {
                input.current?.focus();
                search.retry();
              }}
            />
          </div>
        )}
        {(status === "loading" || status === "results") && (
          <div className="lb-grid px-5 py-2" aria-busy={status === "loading"}>
            {status === "loading"
              ? Array.from({ length: 6 }, (_, i) => <CoverSkeleton key={i} />)
              : results.map(({ book, owned }) => (
                  <BookTile key={book.isbn} book={book} owned={owned} onClick={close} />
                ))}
          </div>
        )}
      </dialog>
    </>
  );
};
