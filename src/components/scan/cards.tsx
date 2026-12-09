import { Link } from "@tanstack/react-router";
import clsx from "clsx";
import { useEffect } from "react";

import { Cover } from "#/components/Cover";
import { ConfusedDino, ShelfDino } from "#/components/Dino";
import { ChevronRight, CircleAlert } from "#/components/icons";
import { ScanSweep } from "#/components/Loaders";
import { CoverBadge } from "#/components/scan/CoverBadge";
import { getGetImageUrl } from "#/generated/api/endpoints";
import type { BookDTO, OwnedBookDTO } from "#/generated/api/models";
import { formatAuthors } from "#/lib/cover";
import { formatIsbn } from "#/lib/isbn";
import { textLang } from "#/lib/lang";

type LookupCardProps = {
  code: string;
  looking: boolean;
  result?: OwnedBookDTO;
  milestone?: number;
};

const CARD_BOX = "rounded-[20px] p-3.5 md:rounded-3xl md:p-4";

const CARD_SHELL = "rounded-3xl shadow-[0_16px_40px_rgba(0,0,0,0.45)]";

export const NotInCatalogue = ({ code }: { code: string }) => (
  <div className={clsx("bg-primary-soft flex items-start gap-4 p-5 text-white", CARD_SHELL)}>
    <ConfusedDino size={56} question={false} className="shrink-0" />
    <div className="flex min-w-0 flex-1 flex-col gap-2.5">
      <p className="font-display text-primary-ink text-base/[1.3] font-extrabold">
        Not in our catalogue
      </p>
      <p className="text-ink text-[0.9375rem]/normal">
        We don’t have this book yet. Try another, or search by title.
      </p>
      <p className="text-ink mt-1 self-start rounded-full bg-black/26 px-3 py-1.5 font-mono text-sm font-medium">
        {formatIsbn(code)}
      </p>
    </div>
  </div>
);

const ALERT_TEXT = "text-danger-text/90 text-[0.8125rem] md:text-sm";

const AlertCard = ({ title, children }: React.PropsWithChildren<{ title: string }>) => (
  <div className={clsx("bg-danger-soft flex items-start gap-3", CARD_BOX)}>
    <CircleAlert
      strokeWidth={2.4}
      aria-hidden
      className="text-danger mt-px size-5.5 shrink-0 md:size-6"
    />
    <div className="min-w-0 flex-1">
      <p className="text-danger-text text-[0.9375rem] font-bold md:text-base">{title}</p>
      {children}
    </div>
  </div>
);

export const DidYouMean = ({ fix }: { fix: string }) => (
  <>
    Did you mean{" "}
    <span className="font-mono">
      …{fix.slice(9, 12)} {fix[12]}
    </span>
    ?
  </>
);

export const Unreadable = ({ fix }: { fix: string }) => (
  <AlertCard title="We can’t read this barcode">
    <p className={clsx(ALERT_TEXT, "mt-0.5 leading-[1.45]")}>
      It isn’t a valid book or store code. Try the barcode on the back cover.
    </p>
    <p className={clsx(ALERT_TEXT, "mt-1")}>
      <DidYouMean fix={fix} />
    </p>
  </AlertCard>
);

export const LookupFailed = ({ onRetry }: { onRetry: () => void }) => (
  <AlertCard title="We couldn’t look this up">
    <p className={clsx(ALERT_TEXT, "mt-0.5 leading-[1.45]")}>
      Check your connection, then try again.
    </p>
    <button
      type="button"
      className="lb-btn lb-btn--soft mt-2.5 min-h-(--tap) px-5"
      onClick={onRetry}
    >
      Try again
    </button>
  </AlertCard>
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

type ResultCardProps = {
  book: BookDTO;
  owned: boolean;
  milestone?: number;
};

const ResultCard = ({ book, owned, milestone }: ResultCardProps) => {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (!reducedMotion) navigator.vibrate?.(30);
  }, [reducedMotion]);

  return (
    <div
      className={clsx(
        "lb-found flex flex-col gap-3 p-4 text-white",
        CARD_SHELL,
        owned ? "bg-(--scan-own) [--badge-ring:var(--scan-own)]" : "bg-primary-soft",
      )}
    >
      {milestone && !reducedMotion && (
        <div className="lb-shelfo">
          <span className="lb-shelfo__tag">{milestone} books. Nice shelf!</span>
          <ShelfDino size={84} className="md:h-auto md:w-27.5" />
        </div>
      )}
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
      <p
        className={clsx(
          "font-display text-base/tight font-extrabold",
          owned ? "text-(--found-accent)" : "text-primary-ink",
        )}
      >
        {owned ? "You own this" : "Not in your library"}
      </p>
      <div className="flex items-center gap-3.5">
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
        {owned && (
          <Link
            to="/books/$isbn"
            params={{ isbn: book.isbn }}
            aria-label={`Open ${book.title}`}
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/16 hover:bg-white/24"
          >
            <ChevronRight aria-hidden strokeWidth={2.4} className="size-4.5" />
          </Link>
        )}
      </div>
    </div>
  );
};

export const LookupCard = ({ code, looking, result, milestone }: LookupCardProps) => {
  if (looking) {
    return (
      <div className={clsx("flex flex-col gap-2.5 bg-(--scan-panel) p-4", CARD_SHELL)}>
        <p className="flex justify-between gap-2 text-[0.9375rem]">
          <span className="font-semibold">Looking it up…</span>
          <span className="text-muted font-mono">{formatIsbn(code)}</span>
        </p>
        <ScanSweep label="Looking it up" />
      </div>
    );
  }

  return result ? (
    <ResultCard book={result.book} owned={result.owned} milestone={milestone} />
  ) : null;
};
