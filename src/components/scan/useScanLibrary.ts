import { useQueryClient } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";

import {
  addMyBook,
  getGetBookByIsbnQueryKey,
  getListMyBooksQueryOptions,
  removeMyBook,
} from "#/generated/api/endpoints";
import type { BookDTO, OwnedBookDTO } from "#/generated/api/models";
import { createBusyTimer } from "#/lib/useBusySpinner";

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

const STEPS = {
  add: { start: "pending", shown: "adding", done: "added", failed: "failed", owned: true },
  undo: {
    start: "undoPending",
    shown: "undoing",
    done: "removed",
    failed: "undoFailed",
    owned: false,
  },
} as const;

const libraryTotal = (queryClient: QueryClient) =>
  queryClient
    .query(getListMyBooksQueryOptions({ page: 0, size: 1 }))
    .then((list) => list.page?.totalElements ?? 0)
    .catch(() => 0);

const resolvePhases = (initial: Record<string, LibraryPhase>, queryClient: QueryClient) => {
  const resolved: Record<string, LibraryPhase> = {};
  for (const [isbn, phase] of Object.entries(initial)) {
    const owned = queryClient.getQueryData<OwnedBookDTO>(getGetBookByIsbnQueryKey(isbn))?.owned;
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

export const useScanLibrary = (initial: Record<string, LibraryPhase> = {}) => {
  const queryClient = useQueryClient();
  const [phases, setPhases] = useState(() => resolvePhases(initial, queryClient));
  const [cardPhases, setCardPhases] = useState<Record<number, CardPhase>>({});
  const [milestones, setMilestones] = useState<Record<number, number>>({});

  const queue = useRef(new Map<string, Promise<void>>());

  const execute = async (
    kind: keyof typeof STEPS,
    book: BookDTO,
    code: string,
    scanId?: number,
  ) => {
    const step = STEPS[kind];
    const setPhase = (phase: LibraryPhase) => setPhases((all) => ({ ...all, [book.isbn]: phase }));
    const setCard = (phase: CardPhase) => {
      if (scanId !== undefined) setCardPhases((all) => ({ ...all, [scanId]: phase }));
    };
    setPhase(step.start);
    setCard("pending");
    const timer = createBusyTimer(() => {
      setPhases((all) =>
        all[book.isbn] === step.start ? { ...all, [book.isbn]: step.shown } : all,
      );
      if (scanId !== undefined)
        setCardPhases((all) => (all[scanId] === "pending" ? { ...all, [scanId]: "adding" } : all));
    });
    timer.begin();
    const saved = await (kind === "add" ? addMyBook(book.isbn) : removeMyBook(book.isbn)).then(
      () => true,
      () => false,
    );
    await timer.settle();
    if (saved) {
      for (const key of new Set([code, book.isbn]))
        queryClient.setQueryData(getGetBookByIsbnQueryKey(key), { book, owned: step.owned });
    }
    setPhase(saved ? step.done : step.failed);
    setCard(saved ? "added" : "failed");
    if (saved && kind === "add" && scanId !== undefined) {
      void libraryTotal(queryClient).then((total) => {
        if (total && total % 10 === 0) setMilestones((all) => ({ ...all, [scanId]: total }));
      });
    }
  };

  const run = (kind: keyof typeof STEPS, book: BookDTO, code: string, scanId?: number) => {
    const previous = queue.current.get(book.isbn) ?? Promise.resolve();
    const job = previous.then(() => execute(kind, book, code, scanId));
    queue.current.set(book.isbn, job);
    return job;
  };

  return {
    add: (book: BookDTO, code: string, scanId?: number) => run("add", book, code, scanId),
    undo: (book: BookDTO) => run("undo", book, book.isbn),
    phaseOf: (isbn: string) => phases[isbn],
    phases,
    milestoneOf: (scanId: number) => milestones[scanId],
    cardPhaseOf: (scanId: number) => cardPhases[scanId],
  };
};
