import { useEffect, useState } from "react";

const SHOW_AFTER_MS = 300;
const MIN_SHOWN_MS = 600;

export const createBusyTimer = (onShow: () => void) => {
  let since = 0;
  let timer: number | undefined;
  return {
    begin: () => {
      clearTimeout(timer);
      since = 0;
      timer = window.setTimeout(() => {
        since = Date.now();
        onShow();
      }, SHOW_AFTER_MS);
    },
    settle: async () => {
      clearTimeout(timer);
      const left = since + MIN_SHOWN_MS - Date.now();
      if (since && left > 0) await new Promise((r) => setTimeout(r, left));
    },
    cancel: () => clearTimeout(timer),
  };
};

export const useBusySpinner = () => {
  const [shown, setShown] = useState(false);
  const [timer] = useState(() => createBusyTimer(() => setShown(true)));

  useEffect(() => timer.cancel, [timer]);

  return {
    shown,
    begin: () => {
      setShown(false);
      timer.begin();
    },
    settle: timer.settle,
  };
};
