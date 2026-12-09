import type { ScanMode } from "#/lib/scanMode";

export type LibraryPhase =
  | "pending"
  | "adding"
  | "added"
  | "failed"
  | "undoPending"
  | "undoing"
  | "undoFailed"
  | "removed";

export type CardPhase = "pending" | "adding" | "added" | "failed";

export const withBook = <T extends { book: { isbn: string } }>(rows: T[], entry: T) =>
  rows.some((row) => row.book.isbn === entry.book.isbn) ? rows : [entry, ...rows];

export const resolvePhases = (
  initial: Record<string, LibraryPhase>,
  ownedOf: (isbn: string) => boolean | undefined,
) => {
  const resolved: Record<string, LibraryPhase> = {};
  for (const [isbn, phase] of Object.entries(initial)) {
    const owned = ownedOf(isbn);
    if (phase === "pending" || phase === "adding") {
      if (owned) resolved[isbn] = "added";
    } else if (phase === "undoPending" || phase === "undoing") {
      resolved[isbn] = owned ? "added" : "removed";
    } else {
      resolved[isbn] = phase;
    }
  }
  return resolved;
};

type ScanViewInput = {
  mode?: ScanMode;
  result?: { owned: boolean };
  phase?: CardPhase;
  loading: boolean;
  retrying: boolean;
  notFound: boolean;
  lookupFailed: boolean;
  cardFix: boolean;
};

export const scanView = (input: ScanViewInput) => {
  const { mode, result, phase, loading, retrying, notFound, lookupFailed, cardFix } = input;
  const autoAdd = mode === "add" && !!result && !result.owned;
  const looking =
    loading || retrying || (autoAdd && (!phase || phase === "pending" || phase === "adding"));
  const failed = lookupFailed && !looking;
  const added = phase === "added";
  const addFailed = phase === "failed" && !!result && !result.owned;
  const ownership = result && (result.owned && !added ? "own" : "locked");
  const reticle = looking
    ? "locked"
    : cardFix || failed || addFailed
      ? "error"
      : notFound
        ? "warn"
        : ownership;
  return { looking, failed, added, reticle };
};
