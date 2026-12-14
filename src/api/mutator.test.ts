import { afterEach, expect, test, vi } from "vitest";

import { customFetch } from "./mutator";

vi.mock("@clerk/react", () => ({ getToken: async () => "token" }));

const sentBody = async (body: unknown) => {
  const fetchMock = vi.fn(async () => new Response(null, { status: 204 }));
  vi.stubGlobal("fetch", fetchMock);
  await customFetch("/x", { method: "PATCH", body });
  return (fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body;
};

afterEach(() => vi.unstubAllGlobals());

test("an already encoded JSON body is sent as it is", async () => {
  expect(await sentBody(JSON.stringify({ name: "a" }))).toBe('{"name":"a"}');
});

test("an object body is encoded once", async () => {
  expect(await sentBody({ name: "a" })).toBe('{"name":"a"}');
});

test("no body stays empty", async () => {
  expect(await sentBody(undefined)).toBeUndefined();
});
