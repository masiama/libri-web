import { Link } from "@tanstack/react-router";
import clsx from "clsx";
import { useEffect } from "react";

import { Cover } from "#/components/Cover";
import { ShelfDino } from "#/components/Dino";
import { Check, ChevronRight, Plus, TriangleAlert } from "#/components/icons";
import { BarSpinner } from "#/components/Loaders";
import { CARD_SHELL, TRY_AGAIN } from "#/components/scan/cardShell";
import { CoverBadge } from "#/components/scan/CoverBadge";
import { getGetImageUrl } from "#/generated/api/endpoints";
import type { BookDTO } from "#/generated/api/models";
import { formatAuthors } from "#/lib/cover";
import { textLang } from "#/lib/lang";

export const AlertCard = ({
  title,
  role,
  children,
}: React.PropsWithChildren<{ title: string; role?: "alert" }>) => (
  <div
    role={role}
    className={clsx("bg-danger-soft flex flex-col gap-3 p-4 text-(--scan-danger-ink)", CARD_SHELL)}
  >
    <p className="font-display text-danger flex items-start gap-2 text-[0.9375rem]/tight font-extrabold">
      <TriangleAlert aria-hidden strokeWidth={2.2} className="mt-px size-5.5 shrink-0" />
      {title}
    </p>
    {children}
  </div>
);

const CONFETTI_COLORS = [
  "var(--frog)",
  "var(--found-accent)",
  "var(--on-primary)",
  "var(--primary-soft)",
  "var(--frog)",
  "var(--found-accent)",
  "var(--on-primary)",
  "var(--primary-soft)",
];

export type AddState = {
  added: boolean;
  adding: boolean;
  failed: boolean;
  wantsFocus: () => boolean;
  onFocused: () => void;
  onAdd: () => void;
};

const BookRow = ({
  book,
  owned,
  chevron,
  linkRef,
  onOpen,
  children,
}: React.PropsWithChildren<{
  book: BookDTO;
  owned: boolean;
  chevron?: boolean;
  linkRef?: (el: HTMLAnchorElement | null) => void;
  onOpen: () => void;
}>) => (
  <div className="flex items-center gap-3.5">
    <Link
      ref={linkRef}
      to="/books/$isbn"
      params={{ isbn: book.isbn }}
      className="flex min-w-0 flex-1 items-center gap-3.5"
      onClick={onOpen}
    >
      <div className="relative w-13 shrink-0">
        <Cover
          isbn={book.isbn}
          title={book.title}
          authors={book.authors}
          src={getGetImageUrl(book.isbn, { side: "front" })}
          width={52}
        />
        {owned && <CoverBadge />}
      </div>
      <div className="min-w-0 flex-1">
        <p
          className="line-clamp-2 text-[0.9375rem]/[1.3] font-semibold"
          lang={textLang(book.title)}
        >
          {book.title}
        </p>
        <p
          className="mt-0.5 truncate text-[0.8125rem]/[1.3] opacity-90"
          lang={textLang(book.authors.join(" "))}
        >
          {formatAuthors(book.authors)}
        </p>
      </div>
      {chevron && (
        <span
          aria-hidden
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/16"
        >
          <ChevronRight strokeWidth={2.4} className="size-4.5" />
        </span>
      )}
    </Link>
    {children}
  </div>
);

type ResultCardProps = {
  book: BookDTO;
  owned: boolean;
  already: boolean;
  milestone?: number;
  add: AddState;
  onOpen: () => void;
};

export const ResultCard = ({ book, owned, already, milestone, add, onOpen }: ResultCardProps) => {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const { added, adding, failed, wantsFocus, onFocused, onAdd } = add;
  const linkable = owned || added;
  useEffect(() => {
    if (!reducedMotion) navigator.vibrate?.(30);
  }, [reducedMotion]);

  const focusWhenWanted = (consume: boolean) => (el: HTMLElement | null) => {
    if (!el || !wantsFocus()) return;
    if (consume) onFocused();
    el.focus();
  };

  if (failed && !owned) {
    return (
      <AlertCard role="alert" title="Couldn’t add this book">
        <p className="text-sm/[1.4]">Nothing was saved.</p>
        <div className="text-white">
          <BookRow book={book} owned={false} onOpen={onOpen}>
            <button
              ref={focusWhenWanted(true)}
              type="button"
              className={clsx(TRY_AGAIN, "shrink-0")}
              onClick={onAdd}
            >
              Try again
            </button>
          </BookRow>
        </div>
      </AlertCard>
    );
  }

  return (
    <div
      className={clsx(
        "lb-found flex flex-col gap-3 p-4 text-white",
        CARD_SHELL,
        added
          ? "bg-primary [--badge-ring:var(--primary)]"
          : owned && !already
            ? "bg-(--scan-own) [--badge-ring:var(--scan-own)]"
            : "bg-primary-soft [--badge-ring:var(--primary-soft)]",
      )}
    >
      {milestone && !reducedMotion && (
        <>
          <div className="lb-shelfo">
            <span className="lb-shelfo__tag">{milestone} books. Nice shelf!</span>
            <ShelfDino size={84} className="md:h-auto md:w-24" />
          </div>
          <div aria-hidden className="lb-confetti">
            {CONFETTI_COLORS.map((color, i) => (
              <span
                key={i}
                style={
                  {
                    "--angle": `${(i * 360) / CONFETTI_COLORS.length}deg`,
                    "--color": color,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        </>
      )}
      <p
        className={clsx(
          "font-display flex items-center gap-1.5 text-base/tight font-extrabold",
          added ? "text-white" : owned && !already ? "text-(--found-accent)" : "text-primary-ink",
        )}
      >
        {added && <Check aria-hidden strokeWidth={3} className="size-4.5" />}
        {added
          ? "Added"
          : owned
            ? already
              ? "Already in your library"
              : "You own this"
            : "Not in your library"}
      </p>
      <BookRow
        book={book}
        owned={owned}
        chevron={linkable}
        linkRef={linkable ? focusWhenWanted(true) : undefined}
        onOpen={onOpen}
      >
        {linkable ? null : (
          <button
            ref={focusWhenWanted(false)}
            type="button"
            aria-disabled={adding}
            className={clsx(
              "flex h-11 shrink-0 items-center rounded-full px-4 text-[0.9375rem]",
              adding
                ? "text-muted gap-2 bg-surface-2 font-semibold [&_output]:h-5"
                : "text-on-frog bg-(--laser) gap-1.5 font-bold",
            )}
            onClick={onAdd}
          >
            {adding ? (
              <>
                <BarSpinner label="Adding" />
                Adding…
              </>
            ) : (
              <>
                <Plus aria-hidden strokeWidth={2.6} className="size-4.5" />
                Add
              </>
            )}
          </button>
        )}
      </BookRow>
    </div>
  );
};
