import { afterEach, describe, expect, it, vi } from "vitest";

import { readScanMode, saveScanMode } from "./scanMode";

const stubStorage = (store: Map<string, string>) =>
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  });

afterEach(() => vi.unstubAllGlobals());

describe("scan mode", () => {
  it("opens on check when nothing is saved or the value is unknown", () => {
    stubStorage(new Map());
    expect(readScanMode()).toBe("check");
    stubStorage(new Map([["libri-scan-mode", "nope"]]));
    expect(readScanMode()).toBe("check");
  });

  it("remembers the last mode", () => {
    const store = new Map<string, string>();
    stubStorage(store);
    saveScanMode("add");
    expect(readScanMode()).toBe("add");
  });

  it("falls back to check when storage is blocked", () => {
    const blocked = () => {
      throw new Error("blocked");
    };
    vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked });
    saveScanMode("add");
    expect(readScanMode()).toBe("check");
  });
});
