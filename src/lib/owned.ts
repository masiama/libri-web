import type { QueryClient } from "@tanstack/react-query";

import { getGetBookByIsbnQueryKey, getSearchBooksQueryKey } from "#/generated/api/endpoints";
import type { BookDTO, OwnedBookDTO } from "#/generated/api/models";

export const setOwned = (
  queryClient: QueryClient,
  book: BookDTO,
  owned: boolean,
  codes: string[] = [book.isbn],
) => {
  for (const code of new Set(codes)) {
    queryClient.setQueryData(getGetBookByIsbnQueryKey(code), { book, owned });
  }
  queryClient.setQueriesData<OwnedBookDTO[]>({ queryKey: getSearchBooksQueryKey() }, (results) =>
    results?.map((r) => (r.book.isbn === book.isbn ? { ...r, owned } : r)),
  );
};
