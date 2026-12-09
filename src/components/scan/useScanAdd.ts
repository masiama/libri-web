import { useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";

import { getGetBookByIsbnQueryKey, useAddMyBook } from "#/generated/api/endpoints";
import type { BookDTO } from "#/generated/api/models";
import { useBusySpinner } from "#/lib/useBusySpinner";

type Target = { book: BookDTO; scanId: number; code: string };

export const useScanAdd = () => {
  const queryClient = useQueryClient();
  const [addedScan, setAddedScan] = useState<number>();
  const [targetScan, setTargetScan] = useState<number>();
  const target = useRef<Target>(undefined);
  const busy = useBusySpinner();
  const mutation = useAddMyBook({
    mutation: {
      onSuccess: async () => {
        await busy.settle();
        if (!target.current) return;
        const { book, scanId, code } = target.current;
        for (const key of new Set([code, book.isbn]))
          queryClient.setQueryData(getGetBookByIsbnQueryKey(key), { book, owned: true });
        setAddedScan(scanId);
      },
      onError: busy.settle,
    },
  });

  const add = (book: BookDTO, scanId: number, code: string) => {
    if (mutation.isPending) return;
    target.current = { book, scanId, code };
    setTargetScan(scanId);
    busy.begin();
    mutation.mutate({ code: book.isbn });
  };

  return {
    add,
    addedScan,
    adding: (scanId: number) => targetScan === scanId && mutation.isPending && busy.shown,
    failed: (scanId: number) => targetScan === scanId && mutation.isError,
  };
};
