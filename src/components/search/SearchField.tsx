import { Link, useNavigate } from "@tanstack/react-router";
import clsx from "clsx";
import { useEffect, useId, useRef, useState } from "react";

import { Cover } from "#/components/Cover";
import { LoadFailed } from "#/components/LoadFailed";
import { OwnedBadge } from "#/components/OwnedBadge";
import { getGetImageUrl } from "#/generated/api/endpoints";
import { formatAuthors } from "#/lib/cover";
import { textLang } from "#/lib/lang";

import { FindAnyBook, NoBooks, SearchBox } from "./states";
import { useCatalogueSearch } from "./useCatalogueSearch";

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || target.closest("input, textarea, select") !== null);

const SkeletonRow = ({ width }: { width: string }) => (
  <div className="flex items-center gap-3.5 px-4 py-2.5" aria-hidden="true">
    <div className="lb-skeleton aspect-[1/1.48] w-14 shrink-0" />
    <div className="flex flex-1 flex-col gap-3">
      <div className="lb-skeleton-text" style={{ width }} />
      <div className="lb-skeleton-text w-2/5" />
    </div>
  </div>
);

export const SearchField = ({ className }: { className?: string }) => {
  const search = useCatalogueSearch();
  const { status, results } = search;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const id = useId();
  const optionId = (i: number) => `${id}-${i}`;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
      if (!input.current?.checkVisibility()) return;
      e.preventDefault();
      input.current.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const type = (value: string) => {
    search.type(value);
    setActive(-1);
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setActive(-1);
  };

  const choose = () => {
    close();
    input.current?.blur();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      return close();
    }
    if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      choose();
      void navigate({ to: "/books/$isbn", params: { isbn: results[active].book.isbn } });
      return;
    }
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    setOpen(true);
    if (!results.length) return;
    const next = active < 0 && step < 0 ? results.length - 1 : (active + step) % results.length;
    setActive(next);
    document.getElementById(optionId(next))?.scrollIntoView({ block: "nearest" });
  };

  return (
    <search
      className={clsx("relative", className)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
    >
      <SearchBox
        ref={input}
        value={search.draft}
        placeholder="Search title or author"
        aria-label="Search title or author"
        aria-keyshortcuts="/"
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- an ARIA combobox: <select> cannot take typed text
        role="combobox"
        aria-expanded={open && status === "results"}
        aria-controls={open && status === "results" ? `${id}-list` : undefined}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? optionId(active) : undefined}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onChange={(e) => type(e.target.value)}
        onKeyDown={onKeyDown}
        onClear={() => {
          type("");
          input.current?.focus();
        }}
      >
        <kbd
          aria-hidden="true"
          className="bg-surface-2 rounded-ui-xs px-1.75 py-0.75 font-mono text-xs peer-focus:hidden max-lg:hidden"
        >
          /
        </kbd>
      </SearchBox>
      {open && (
        // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- keeps focus in the field on click
        <div
          className="bg-surface text-ink rounded-ui-xl inset-ring-line shadow-pop absolute inset-x-0 top-14.5 z-30 flex max-h-[min(620px,calc(100dvh-80px))] flex-col gap-1 overflow-y-auto p-3 inset-ring-1"
          onMouseDown={(e) => e.preventDefault()}
        >
          <output
            className={clsx(
              "text-muted px-4 pt-1 pb-2 text-[0.8125rem] font-semibold",
              (status === "empty" || status === "none" || status === "failed") && "lb-sr-only",
            )}
          >
            {search.label}
          </output>
          {status === "empty" && <FindAnyBook />}
          {status === "loading" &&
            ["70%", "55%", "64%"].map((w) => <SkeletonRow key={w} width={w} />)}
          {status === "none" && <NoBooks q={search.draft.trim()} />}
          {status === "failed" && (
            <div role="alert" className="flex flex-col items-center gap-2.5 px-6 py-7 text-center">
              <LoadFailed
                title="The search didn’t work"
                onRetry={() => {
                  input.current?.focus();
                  search.retry();
                }}
              />
            </div>
          )}
          {status === "results" && (
            <div
              // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- results are links, which <select> cannot hold
              role="listbox"
              id={`${id}-list`}
              aria-label="Books"
              className="flex flex-col gap-1"
            >
              {results.map(({ book, owned }, i) => (
                <Link
                  key={book.isbn}
                  id={optionId(i)}
                  // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a link that is also a listbox option
                  role="option"
                  aria-selected={i === active}
                  tabIndex={-1}
                  to="/books/$isbn"
                  params={{ isbn: book.isbn }}
                  className={clsx(
                    "text-ink rounded-ui-md flex items-center gap-3.5 px-4 py-2.5 no-underline",
                    i === active
                      ? "bg-primary-soft shadow-[inset_0_0_0_2px_var(--focus)]"
                      : "hover:bg-surface-2",
                  )}
                  onClick={choose}
                >
                  <div className="relative shrink-0">
                    <Cover
                      isbn={book.isbn}
                      title={book.title}
                      authors={book.authors}
                      src={getGetImageUrl(book.isbn, { side: "front" })}
                      width={56}
                    />
                    {owned && (
                      <OwnedBadge className="-right-1.5 -bottom-1.5 size-5 shadow-[0_0_0_2.5px_var(--surface)]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div
                      className="line-clamp-2 text-[0.9375rem] leading-[1.3] font-semibold"
                      lang={textLang(book.title)}
                    >
                      {book.title}
                    </div>
                    <div
                      className="text-muted mt-0.5 truncate text-[0.8125rem] leading-[1.3]"
                      lang={textLang(book.authors.join(" "))}
                    >
                      {formatAuthors(book.authors)}
                    </div>
                  </div>
                  {owned && <span className="lb-sr-only"> · In your library</span>}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </search>
  );
};
