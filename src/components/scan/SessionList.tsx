import { Cover } from "#/components/Cover";
import { getGetImageUrl } from "#/generated/api/endpoints";
import type { BookDTO } from "#/generated/api/models";
import { formatAuthors } from "#/lib/cover";
import { textLang } from "#/lib/lang";

export type ScannedBook = { id: number; book: BookDTO };

export const SessionList = ({ rows }: { rows: ScannedBook[] }) => (
  <section
    aria-labelledby="session-title"
    className="flex flex-1 flex-col gap-2 rounded-t-3xl bg-(--scan-list) px-3 py-3.5 md:gap-2.5 md:rounded-3xl md:p-4.5 lg:min-h-0 lg:rounded-xl lg:p-5.5"
  >
    <div className="flex items-center justify-between gap-2">
      <h2
        id="session-title"
        className="font-display text-[0.8125rem] font-semibold md:text-[0.9375rem]"
      >
        This session
      </h2>
      <p className="lb-chip font-display h-8 min-w-9 justify-center px-3">
        {rows.length}
        <span className="sr-only"> scanned</span>
      </p>
    </div>
    {rows.length ? (
      <ul className="grid content-start gap-2 md:grid-cols-2 lg:min-h-0 lg:grid-cols-1 lg:overflow-y-auto">
        {rows.map(({ id, book }) => (
          <li
            key={id}
            className="flex min-w-0 items-center gap-2.5 rounded-[14px] bg-(--scan-row) p-1.5 md:gap-3 md:rounded-2xl md:p-2"
          >
            <Cover
              isbn={book.isbn}
              title={book.title}
              authors={book.authors}
              src={getGetImageUrl(book.isbn, { side: "front" })}
              width={32}
              className="md:w-10"
            />
            <div className="min-w-0 flex-1">
              <p
                className="truncate text-[0.8125rem] font-semibold md:text-sm"
                lang={textLang(book.title)}
              >
                {book.title}
              </p>
              <p className="text-muted truncate text-xs" lang={textLang(book.authors.join(" "))}>
                {formatAuthors(book.authors)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    ) : (
      <p className="text-muted text-[0.8125rem] md:text-sm">
        Nothing yet. Your first book will land here.
      </p>
    )}
  </section>
);
