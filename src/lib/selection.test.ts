import { expect, test } from "vitest";

import type { BookDTO } from "#/generated/api/models";

import { removeBook, setRange, toggleBook } from "./selection";

const book = (isbn: string) => ({ isbn, title: isbn, authors: [] }) as unknown as BookDTO;
const isbns = (picked: readonly BookDTO[]) => picked.map((b) => b.isbn);

test("toggle adds a book, keeping pick order", () => {
  expect(isbns(toggleBook([book("a")], book("b")))).toEqual(["a", "b"]);
});

test("toggle on a picked book removes only that book", () => {
  expect(isbns(toggleBook([book("a"), book("b"), book("c")], book("b")))).toEqual(["a", "c"]);
});

test("remove drops one book and ignores an unknown isbn", () => {
  const picked = [book("a"), book("b")];
  expect(isbns(removeBook(picked, "a"))).toEqual(["b"]);
  expect(isbns(removeBook(picked, "z"))).toEqual(["a", "b"]);
});

const row = ["a", "b", "c", "d", "e"].map(book);

test("range on selects every book between, either direction", () => {
  expect(isbns(setRange([], row, "b", "d", true)!)).toEqual(["b", "c", "d"]);
  expect(isbns(setRange([], row, "d", "b", true)!)).toEqual(["b", "c", "d"]);
});

test("range on keeps books already picked, with no duplicates", () => {
  expect(isbns(setRange([book("e"), book("c")], row, "b", "d", true)!)).toEqual([
    "e",
    "c",
    "b",
    "d",
  ]);
});

test("range off unpicks the books between and leaves the rest", () => {
  const picked = row;
  expect(isbns(setRange(picked, row, "b", "d", false)!)).toEqual(["a", "e"]);
});

test("range with an end off the page is null", () => {
  expect(setRange([], row, "a", "z", true)).toBeNull();
  expect(setRange([], row, "z", "a", true)).toBeNull();
});
