import { Link, type HistoryState } from "@tanstack/react-router";

import { Cover } from "#/components/Cover";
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
};

export const BookTile = ({ book, owned, state, onClick }: BookTileProps) => (
  <Link
    to="/books/$isbn"
    params={{ isbn: book.isbn }}
    state={state}
    className="lb-book"
    onClick={onClick}
  >
    <div className="relative">
      <Cover
        isbn={book.isbn}
        title={book.title}
        authors={book.authors}
        src={getGetImageUrl(book.isbn, { side: "front" })}
        width={107}
        className="w-full"
      />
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
  </Link>
);
