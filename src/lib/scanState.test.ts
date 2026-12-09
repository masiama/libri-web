import { describe, expect, it } from "vitest";

import { resolvePhases, scanView, withBook } from "./scanState";

const idle = {
  loading: false,
  retrying: false,
  notFound: false,
  lookupFailed: false,
  cardFix: false,
};

describe("withBook", () => {
  it("adds a new book on top and ignores one already in the list", () => {
    const a = { book: { isbn: "1" }, owned: true };
    const b = { book: { isbn: "2" }, owned: false };
    const rows = withBook(withBook([], a), b);
    expect(rows.map((r) => r.book.isbn)).toEqual(["2", "1"]);
    expect(withBook(rows, { book: { isbn: "1" }, owned: false })).toBe(rows);
  });
});

describe("resolvePhases", () => {
  it("settles running adds and undos from the library answer", () => {
    const owned = (isbn: string) => ({ a: true, b: false, c: true, d: false })[isbn];
    expect(
      resolvePhases(
        { a: "adding", b: "pending", c: "undoing", d: "undoPending", e: "added", f: "failed" },
        owned,
      ),
    ).toEqual({ a: "added", c: "added", d: "removed", e: "added", f: "failed" });
  });
});

describe("scanView", () => {
  it("keeps Add mode on the looking card only until the add starts finishing", () => {
    const base = { ...idle, mode: "add" as const, result: { owned: false } };
    expect(scanView(base).looking).toBe(true);
    expect(scanView({ ...base, phase: "pending" }).looking).toBe(true);
    expect(scanView({ ...base, phase: "added" }).looking).toBe(false);
    expect(scanView({ ...base, phase: "failed" })).toMatchObject({
      looking: false,
      reticle: "error",
    });
  });

  it("does not wait for an add in Check mode or for a book you own", () => {
    expect(scanView({ ...idle, mode: "check", result: { owned: false } }).looking).toBe(false);
    expect(scanView({ ...idle, mode: "add", result: { owned: true } }).looking).toBe(false);
  });

  it("colours the frame by what the scan found", () => {
    expect(scanView({ ...idle, mode: "check", result: { owned: true } }).reticle).toBe("own");
    expect(scanView({ ...idle, mode: "check", result: { owned: false } }).reticle).toBe("locked");
    expect(
      scanView({ ...idle, mode: "check", result: { owned: false }, phase: "added" }).reticle,
    ).toBe("locked");
    expect(scanView({ ...idle, notFound: true }).reticle).toBe("warn");
    expect(scanView({ ...idle, cardFix: true }).reticle).toBe("error");
    expect(scanView({ ...idle, lookupFailed: true })).toMatchObject({
      failed: true,
      reticle: "error",
    });
    expect(scanView({ ...idle, loading: true }).reticle).toBe("locked");
  });
});
