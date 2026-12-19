import { useId, useRef, useState } from "react";

import { CollectionPicker } from "#/components/CollectionPicker";
import { Cover } from "#/components/Cover";
import { List, Plus, Trash2, X } from "#/components/icons";
import { getGetImageUrl } from "#/generated/api/endpoints";
import type { BookDTO } from "#/generated/api/models";
import { formatAuthors } from "#/lib/cover";
import { textLang } from "#/lib/lang";

type SelectedBooksProps = {
  books: readonly BookDTO[];
  onRemove: (isbn: string) => void;
  onClear: () => void;
  onRemoveFromCollection?: () => void;
};

export const SelectedBooks = ({
  books,
  onRemove,
  onClear,
  onRemoveFromCollection,
}: SelectedBooksProps) => {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [picking, setPicking] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const fab = useRef<HTMLButtonElement>(null);
  const empty = books.length === 0;

  const close = () => {
    list.current?.hidePopover();
    fab.current?.focus();
  };

  const clear = () => {
    close();
    onClear();
  };

  const remove = (e: React.MouseEvent<HTMLButtonElement>, isbn: string) => {
    const row = e.currentTarget.closest("li")!;
    const next = row.nextElementSibling ?? row.previousElementSibling;
    if (next) next.querySelector("button")?.focus();
    else close();
    onRemove(isbn);
  };

  return (
    <>
      <button
        ref={fab}
        type="button"
        popoverTarget={id}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-disabled={empty}
        aria-label={`Selected books: ${books.length}`}
        className="bg-primary fixed right-4 bottom-5 z-10 grid size-15 cursor-pointer place-items-center rounded-full border-0 text-white shadow-[0_1px_2px_rgba(40,20,90,0.2),0_10px_28px_rgba(80,50,180,0.35)] aria-disabled:cursor-default aria-disabled:opacity-50 md:right-7 md:bottom-7"
        onClick={(e) => empty && e.preventDefault()}
      >
        <List size={26} strokeWidth={2.2} aria-hidden />
        {!empty && (
          <span
            aria-hidden
            className="bg-ink text-bg absolute -top-1.5 -right-1.5 grid h-6.5 min-w-6.5 place-items-center rounded-full px-1.75 font-mono text-[0.8125rem] font-semibold shadow-[0_0_0_2px_var(--bg)]"
          >
            {books.length}
          </span>
        )}
      </button>
      <div
        ref={list}
        id={id}
        popover="auto"
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a popover div; a <dialog> stays hidden until showModal
        role="dialog"
        aria-label="Selected books"
        className="bg-surface text-ink fixed inset-auto right-4 bottom-24 m-0 max-h-[min(36rem,calc(100dvh-9rem))] w-[min(358px,calc(100vw-2rem))] flex-col overflow-hidden rounded-[22px] border-0 p-0 shadow-md open:flex md:right-7 md:bottom-26 md:w-95"
        onToggle={(e) => {
          const isOpen = e.newState === "open";
          setOpen(isOpen);
          if (isOpen) e.currentTarget.querySelector("button")?.focus();
        }}
      >
        <div className="flex items-center gap-2 pt-3.5 pr-2 pb-2 pl-4.5">
          <h2 className="font-display m-0 text-base font-semibold">{books.length} selected</h2>
          <button
            type="button"
            className="text-primary-ink ml-auto min-h-11 cursor-pointer border-0 bg-transparent px-3 text-sm font-bold"
            onClick={clear}
          >
            Clear all
          </button>
        </div>
        <ul className="m-0 min-h-0 flex-1 list-none overflow-auto px-2 py-0">
          {books.map((book) => (
            <li key={book.isbn} className="flex min-h-17 items-center gap-3.5 py-1 pr-1 pl-2">
              <Cover
                isbn={book.isbn}
                title={book.title}
                authors={book.authors}
                src={getGetImageUrl(book.isbn, { side: "front" })}
                width={44}
                className="shrink-0"
              />
              <span className="min-w-0 flex-1">
                <span
                  className="block truncate text-[0.9375rem] leading-[1.3] font-semibold"
                  lang={textLang(book.title)}
                >
                  {book.title}
                </span>
                <span
                  className="lb-muted mt-0.5 block truncate text-[0.8125rem] leading-[1.3]"
                  lang={textLang(book.authors.join(" "))}
                >
                  {formatAuthors(book.authors)}
                </span>
              </span>
              <button
                type="button"
                aria-label={`Remove ${book.title} from the selection`}
                className="text-muted grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent"
                onClick={(e) => remove(e, book.isbn)}
              >
                <X size={20} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
        <div className="border-line flex flex-col gap-1.5 border-t px-4 pt-3 pb-4">
          <button
            type="button"
            aria-disabled={empty}
            className="lb-btn lb-btn--primary h-13"
            onClick={() => {
              if (empty) return;
              list.current?.hidePopover();
              setPicking(true);
            }}
          >
            <Plus size={18} strokeWidth={2.6} aria-hidden />
            Add to collection
          </button>
          {onRemoveFromCollection && (
            <button
              type="button"
              aria-disabled={empty}
              className="text-danger flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-transparent text-[0.9375rem] font-semibold"
              onClick={() => {
                if (empty) return;
                close();
                onRemoveFromCollection();
              }}
            >
              <Trash2 size={18} aria-hidden />
              Remove from this collection
            </button>
          )}
        </div>
      </div>
      {picking && (
        <CollectionPicker
          books={books}
          bulk
          onClose={() => {
            setPicking(false);
            fab.current?.focus();
          }}
        />
      )}
    </>
  );
};
