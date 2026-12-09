import type { ScannedBook } from "#/components/scan/SessionList";
import type { LibraryPhase } from "#/lib/scanState";

type SavedSession = {
  historyKey?: string;
  rows: ScannedBook[];
  phases: Record<string, LibraryPhase>;
};

let saved: SavedSession | undefined;

export const saveScanSession = (session: SavedSession) => {
  saved = session;
};

export const restoreScanSession = (historyKey?: string) =>
  historyKey !== undefined && saved?.historyKey === historyKey ? saved : undefined;
