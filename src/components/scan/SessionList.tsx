import { Link } from "@tanstack/react-router";
import clsx from "clsx";

import { Cover } from "#/components/Cover";
import { Plus, Undo2 } from "#/components/icons";
import { BarSpinner } from "#/components/Loaders";
import { CoverBadge } from "#/components/scan/CoverBadge";
import type { LibraryPhase } from "#/components/scan/useScanLibrary";
import { getGetImageUrl } from "#/generated/api/endpoints";
import type { BookDTO } from "#/generated/api/models";
import { formatAuthors } from "#/lib/cover";
import { textLang } from "#/lib/lang";
import type { ScanMode } from "#/lib/scanMode";

export type ScannedBook = { book: BookDTO; owned: boolean };

type RowProps = {
  row: ScannedBook;
  phase?: LibraryPhase;
  onAdd: () => void;
  onUndo: () => void;
  onOpen: () => void;
};

const STATUS: Record<LibraryPhase, { text: string; tone: string }> = {
  pending: { text: "Not in your library", tone: "" },
  adding: { text: "Adding…", tone: "" },
  added: { text: "Added", tone: "text-frog" },
  failed: { text: "Couldn’t add", tone: "text-danger" },
  undoPending: { text: "Added", tone: "text-frog" },
  undoing: { text: "Removing…", tone: "" },
  undoFailed: { text: "Couldn’t remove", tone: "text-danger" },
  removed: { text: "Not in your library", tone: "" },
};

type ActionView = "add" | "adding" | "undo" | "removing" | "retry";

const ACTION_CLASS: Record<ActionView, string> = {
  add: "text-frog gap-1 pr-3.5 pl-2.5 shadow-[inset_0_0_0_1.5px_currentColor]",
  adding: "text-muted gap-2 bg-(--surface-2) px-3.5 font-semibold [&_output]:h-4.5",
  undo: "text-muted w-11",
  removing: "text-muted w-11 [&_output]:h-4.5",
  retry: "text-danger px-3.5 shadow-[inset_0_0_0_1.5px_currentColor]",
};

const actionView = (phase?: LibraryPhase): ActionView => {
  if (phase === "adding") return "adding";
  if (phase === "undoing") return "removing";
  if (phase === "failed" || phase === "undoFailed") return "retry";
  if (phase === "added" || phase === "undoPending") return "undo";
  return "add";
};

const SessionRow = ({ row: { book, owned }, phase, onAdd, onUndo, onOpen }: RowProps) => {
  const status = phase
    ? STATUS[phase]
    : { text: owned ? "In your library" : "Not in your library", tone: "" };
  const inLibrary =
    owned || (!!phase && !["pending", "adding", "failed", "removed"].includes(phase));
  const view = actionView(phase);
  const busy = view === "adding" || view === "removing";
  const ariaLabel = {
    add: `Add ${book.title}`,
    adding: "Adding",
    undo: `Undo adding ${book.title}`,
    removing: "Removing",
    retry:
      phase === "undoFailed"
        ? `Try removing ${book.title} again`
        : `Try adding ${book.title} again`,
  }[view];

  return (
    <li
      className={clsx(
        "flex min-w-0 items-center gap-3 rounded-2xl bg-(--scan-row) px-2 py-1.5 [--badge-ring:var(--scan-row)]",
        busy && "opacity-72",
      )}
    >
      <Link
        to="/books/$isbn"
        params={{ isbn: book.isbn }}
        className="flex min-w-0 flex-1 items-center gap-3"
        onClick={onOpen}
      >
        <div className="relative w-9 shrink-0 md:w-11">
          <Cover
            isbn={book.isbn}
            title={book.title}
            authors={book.authors}
            src={getGetImageUrl(book.isbn, { side: "front" })}
            width={36}
            className="md:w-11"
          />
          {inLibrary && <CoverBadge />}
        </div>
        <div className="min-w-0 flex-1">
          <p
            className="truncate text-sm font-semibold md:text-[0.9375rem]"
            lang={textLang(book.title)}
          >
            {book.title}
          </p>
          <p className="text-muted truncate text-xs md:text-[0.8125rem]">
            {book.authors.length > 0 && (
              <span className="md:max-lg:hidden" lang={textLang(book.authors.join(" "))}>
                {formatAuthors(book.authors)} ·{" "}
              </span>
            )}
            <span className={status.tone}>{status.text}</span>
          </p>
        </div>
      </Link>
      {!owned && (
        <button
          type="button"
          aria-disabled={busy}
          aria-label={ariaLabel}
          className={clsx(
            "flex h-11 shrink-0 items-center justify-center rounded-full text-sm font-bold",
            ACTION_CLASS[view],
          )}
          onClick={() => {
            if (busy) return;
            if (view === "undo" || phase === "undoFailed") onUndo();
            else onAdd();
          }}
        >
          {view === "adding" && (
            <>
              <BarSpinner label="Adding" />
              Adding…
            </>
          )}
          {view === "removing" && <BarSpinner label="Removing" />}
          {view === "undo" && <Undo2 aria-hidden strokeWidth={2.2} className="size-4.5" />}
          {view === "retry" && "Try again"}
          {view === "add" && (
            <>
              <Plus aria-hidden strokeWidth={2.6} className="size-4" />
              Add
            </>
          )}
        </button>
      )}
    </li>
  );
};

type ListProps = {
  rows: ScannedBook[];
  mode: ScanMode;
  phaseOf: (isbn: string) => LibraryPhase | undefined;
  onAdd: (row: ScannedBook) => void;
  onUndo: (row: ScannedBook) => void;
  onOpen: () => void;
};

const COUNT_LABEL: Record<ScanMode, string> = { check: "checked", add: "added" };
const EMPTY_TEXT: Record<ScanMode, string> = {
  check: "Nothing yet. Books you check will land here.",
  add: "Nothing yet. Books you add will land here.",
};

export const SessionList = ({ rows, mode, phaseOf, onAdd, onUndo, onOpen }: ListProps) => (
  <section
    aria-labelledby="session-title"
    className="flex flex-1 flex-col gap-3 rounded-t-[28px] bg-(--scan-list) p-4 md:rounded-3xl md:p-4.5 lg:min-h-0"
  >
    <div className="flex items-center justify-between gap-2">
      <h2 id="session-title" className="font-display text-sm font-semibold md:text-base">
        This session
      </h2>
      <p className="lb-chip font-display h-8 min-w-9 justify-center px-3">
        {rows.length}
        <span className="sr-only"> {COUNT_LABEL[mode]}</span>
      </p>
    </div>
    {rows.length ? (
      <ul className="grid content-start gap-2 md:grid-cols-2 lg:min-h-0 lg:grid-cols-1 lg:overflow-y-auto">
        {rows.map((row) => (
          <SessionRow
            key={row.book.isbn}
            row={row}
            phase={phaseOf(row.book.isbn)}
            onAdd={() => onAdd(row)}
            onUndo={() => onUndo(row)}
            onOpen={onOpen}
          />
        ))}
      </ul>
    ) : (
      <p className="text-muted px-1 py-1.5 text-[0.9375rem]/normal">{EMPTY_TEXT[mode]}</p>
    )}
  </section>
);
