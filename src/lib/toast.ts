import { useSyncExternalStore } from "react";

export type Toast = {
  message: string;
  error?: boolean;
  action?: { label: string; run: () => void };
};

let current: Toast | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let duration = 0;
const listeners = new Set<() => void>();

const set = (toast: Toast | null) => {
  current = toast;
  listeners.forEach((l) => l());
};

export const dismissToast = () => {
  clearTimeout(timer);
  set(null);
};

const start = () => {
  clearTimeout(timer);
  timer = setTimeout(dismissToast, duration);
};

export const pauseToast = () => clearTimeout(timer);
export const resumeToast = () => current && start();

export const showToast = (message: string, options: Pick<Toast, "action" | "error"> = {}) => {
  duration = options.action ? 8000 : 5000;
  set({ message, ...options });
  start();
};

export const useToast = () =>
  useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      return () => listeners.delete(onChange);
    },
    () => current,
  );

export const currentToast = () => current;
