import { Link, type HistoryState } from "@tanstack/react-router";
import clsx from "clsx";

import { Cover } from "#/components/Cover";
import { Check } from "#/components/icons";
import { OwnedBadge } from "#/components/OwnedBadge";
import { getGetImageUrl } from "#/generated/api/endpoints";
import type { BookDTO } from "#/generated/api/models";
import { formatAuthors } from "#/lib/cover";
import { textLang } from "#/lib/lang";

type BookTileProps = {
  book: BookDTO;
  owned?: boolean;
  state?: HistoryState;
  onClick?: () => void;
  select?: { picked: boolean; onToggle: (shift: boolean) => void };
};

export const BookTile = ({ book, owned, state, onClick, select }: BookTileProps) => {
  const body = (
    <>
      <div className="relative">
        <Cover
          isbn={book.isbn}
          title={book.title}
          authors={book.authors}
          src={getGetImageUrl(book.isbn, { side: "front" })}
          width={107}
          className="w-full"
        />
        {select && (
          <>
            {select.picked && (
              <span
                aria-hidden
                className="absolute inset-0 rounded-[2px_6px_6px_2px] shadow-[inset_0_0_0_4px_var(--primary)]"
              />
            )}
            <span
              aria-hidden
              className={clsx(
                "absolute top-2 right-2 grid size-7 place-items-center rounded-full",
                select.picked
                  ? "bg-primary shadow-[0_0_0_2px_var(--surface)]"
                  : "bg-[color-mix(in_srgb,var(--surface)_88%,transparent)] shadow-[inset_0_0_0_2px_var(--primary)]",
              )}
            >
              {select.picked && <Check size={16} strokeWidth={3} color="#fff" />}
            </span>
          </>
        )}
        {owned && (
          <OwnedBadge className="-right-1.5 -bottom-1.5 size-5.5 shadow-[0_0_0_2.5px_var(--surface)]" />
        )}
      </div>
      <div className="lb-book__title" lang={textLang(book.title)}>
        {book.title}
      </div>
      <div className="lb-book__author" lang={textLang(book.authors.join(" "))}>
        {formatAuthors(book.authors)}
      </div>
      {owned && <span className="lb-sr-only"> · In your library</span>}
    </>
  );

  if (select)
    return (
      <button
        type="button"
        aria-pressed={select.picked}
        className="lb-book w-full cursor-pointer border-0 bg-transparent p-0 text-left select-none"
        onClick={(e) => select.onToggle(e.shiftKey)}
      >
        {body}
      </button>
    );

  return (
    <Link
      to="/books/$isbn"
      params={{ isbn: book.isbn }}
      state={state}
      className="lb-book"
      onClick={onClick}
    >
      {body}
    </Link>
  );
};
