import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { currentToast, dismissToast, pauseToast, resumeToast, showToast } from "./toast";

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  dismissToast();
  vi.useRealTimers();
});

test("a message goes away after 5 seconds", () => {
  showToast("Added");
  expect(currentToast()?.message).toBe("Added");
  vi.advanceTimersByTime(4999);
  expect(currentToast()).not.toBeNull();
  vi.advanceTimersByTime(1);
  expect(currentToast()).toBeNull();
});

test("a message with an action stays 8 seconds", () => {
  showToast("Removed", { action: { label: "Undo", run: () => {} } });
  vi.advanceTimersByTime(7999);
  expect(currentToast()).not.toBeNull();
  vi.advanceTimersByTime(1);
  expect(currentToast()).toBeNull();
});

test("hovering holds the toast, leaving restarts the full time", () => {
  showToast("Added");
  vi.advanceTimersByTime(4000);
  pauseToast();
  vi.advanceTimersByTime(60000);
  expect(currentToast()).not.toBeNull();
  resumeToast();
  vi.advanceTimersByTime(4999);
  expect(currentToast()).not.toBeNull();
  vi.advanceTimersByTime(1);
  expect(currentToast()).toBeNull();
});

test("a new toast replaces the old one and restarts the timer", () => {
  showToast("one");
  vi.advanceTimersByTime(4000);
  showToast("two");
  vi.advanceTimersByTime(4000);
  expect(currentToast()?.message).toBe("two");
  vi.advanceTimersByTime(1000);
  expect(currentToast()).toBeNull();
});
