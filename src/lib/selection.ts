import { useState } from "react";

import type { BookDTO } from "#/generated/api/models";

export type Picked = readonly BookDTO[];

export const toggleBook = (picked: Picked, book: BookDTO): Picked =>
  picked.some((b) => b.isbn === book.isbn)
    ? picked.filter((b) => b.isbn !== book.isbn)
    : [...picked, book];

export const removeBook = (picked: Picked, isbn: string): Picked =>
  picked.filter((b) => b.isbn !== isbn);

export const setRange = (
  picked: Picked,
  visible: readonly BookDTO[],
  from: string,
  to: string,
  on: boolean,
): Picked | null => {
  const a = visible.findIndex((b) => b.isbn === from);
  const b = visible.findIndex((x) => x.isbn === to);
  if (a < 0 || b < 0) return null;
  const range = visible.slice(Math.min(a, b), Math.max(a, b) + 1);
  if (!on) return picked.filter((p) => !range.some((r) => r.isbn === p.isbn));
  return [...picked, ...range.filter((r) => !picked.some((p) => p.isbn === r.isbn))];
};

export const useSelection = () => {
  const [selecting, setSelecting] = useState(false);
  const [picked, setPicked] = useState<Picked>([]);
  const [anchor, setAnchor] = useState<string>();
  const isPicked = (isbn: string) => picked.some((b) => b.isbn === isbn);
  return {
    selecting,
    picked,
    isPicked,
    start: () => setSelecting(true),
    done: () => {
      setSelecting(false);
      setPicked([]);
      setAnchor(undefined);
    },
    click: (book: BookDTO, visible: readonly BookDTO[], shift: boolean) => {
      const range =
        shift && anchor ? setRange(picked, visible, anchor, book.isbn, isPicked(anchor)) : null;
      setPicked(range ?? toggleBook(picked, book));
      setAnchor(book.isbn);
    },
    remove: (isbn: string) => {
      setPicked((p) => removeBook(p, isbn));
      if (isbn === anchor) setAnchor(undefined);
    },
    clear: () => {
      setPicked([]);
      setAnchor(undefined);
    },
  };
};
