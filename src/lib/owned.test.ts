import { QueryClient } from "@tanstack/react-query";
import { expect, test } from "vitest";

import { getGetBookByIsbnQueryKey, getSearchBooksQueryKey } from "#/generated/api/endpoints";

import { setOwned } from "./owned";

const book = (isbn: string) => ({ isbn, title: isbn, authors: [] }) as never;

test("marks the book owned in its own cache and in every cached search", () => {
  const client = new QueryClient();
  client.setQueryData(getSearchBooksQueryKey({ q: "a" }), [
    { book: book("1"), owned: false },
    { book: book("2"), owned: false },
  ]);
  client.setQueryData(getSearchBooksQueryKey({ q: "b" }), [{ book: book("1"), owned: false }]);

  setOwned(client, book("1"), true, ["0001", "1"]);

  expect(client.getQueryData(getSearchBooksQueryKey({ q: "a" }))).toEqual([
    { book: book("1"), owned: true },
    { book: book("2"), owned: false },
  ]);
  expect(client.getQueryData(getSearchBooksQueryKey({ q: "b" }))).toEqual([
    { book: book("1"), owned: true },
  ]);
  expect(client.getQueryData(getGetBookByIsbnQueryKey("0001"))).toEqual({
    book: book("1"),
    owned: true,
  });
});
