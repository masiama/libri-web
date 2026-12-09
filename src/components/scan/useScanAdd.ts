import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { addMyBook, getGetBookByIsbnQueryKey } from "#/generated/api/endpoints";
import type { BookDTO } from "#/generated/api/models";
import { createBusyTimer } from "#/lib/useBusySpinner";

type AddPhase = "pending" | "adding" | "added" | "failed";

export const useScanAdd = () => {
  const queryClient = useQueryClient();
  const [phases, setPhases] = useState<Record<number, AddPhase>>({});
  const setPhase = (scanId: number, phase: AddPhase) =>
    setPhases((all) => ({ ...all, [scanId]: phase }));

  const add = async (book: BookDTO, scanId: number, code: string) => {
    const phase = phases[scanId];
    if (phase === "pending" || phase === "adding") return;
    setPhase(scanId, "pending");
    const timer = createBusyTimer(() =>
      setPhases((all) => (all[scanId] === "pending" ? { ...all, [scanId]: "adding" } : all)),
    );
    timer.begin();
    const saved = await addMyBook(book.isbn).then(
      () => true,
      () => false,
    );
    await timer.settle();
    if (saved) {
      for (const key of new Set([code, book.isbn])) {
        queryClient.setQueryData(getGetBookByIsbnQueryKey(key), { book, owned: true });
      }
    }
    setPhase(scanId, saved ? "added" : "failed");
  };

  return { add, phaseOf: (scanId: number) => phases[scanId] };
};
