import { useEffect, useRef, useState } from "react";

import { useSearchBooks } from "#/generated/api/endpoints";
import { plural } from "#/lib/plural";

const DELAY_MS = 300;
const SEARCH_LIMIT = 10;

type SearchStatus = "empty" | "loading" | "failed" | "none" | "results";

export const useCatalogueSearch = () => {
  const [draft, setDraft] = useState("");
  const [q, setQ] = useState("");
  const timer = useRef<number>(undefined);
  const search = useSearchBooks({ q }, { query: { enabled: !!q, retry: 2 } });

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const term = draft.trim();
  const status: SearchStatus = !term
    ? "empty"
    : term !== q || (search.isFetching && !search.data)
      ? "loading"
      : search.isError && !search.data
        ? "failed"
        : search.data?.length
          ? "results"
          : "none";

  const results = (status === "results" && search.data) || [];

  return {
    draft,
    status,
    results,
    label:
      status === "loading"
        ? "Searching…"
        : status === "results"
          ? results.length === SEARCH_LIMIT
            ? `${SEARCH_LIMIT}+ books`
            : plural(results.length, "book", "books")
          : status === "none"
            ? "0 books"
            : "",
    type: (value: string) => {
      setDraft(value);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setQ(value.trim()), DELAY_MS);
    },
    retry: () => void search.refetch(),
  };
};
