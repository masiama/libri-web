import { useEffect, useRef, useState } from "react";

const SHOW_AFTER_MS = 300;
const MIN_SHOWN_MS = 600;

export const useBusySpinner = () => {
  const [shown, setShown] = useState(false);
  const since = useRef(0);
  const timer = useRef<number>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const begin = () => {
    clearTimeout(timer.current);
    since.current = 0;
    setShown(false);
    timer.current = window.setTimeout(() => {
      since.current = Date.now();
      setShown(true);
    }, SHOW_AFTER_MS);
  };

  const settle = async () => {
    clearTimeout(timer.current);
    const left = since.current + MIN_SHOWN_MS - Date.now();
    if (since.current && left > 0) await new Promise((r) => setTimeout(r, left));
  };

  return { shown, begin, settle };
};
