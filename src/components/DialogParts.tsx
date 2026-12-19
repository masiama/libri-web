import clsx from "clsx";
import { useRef, useState, type ReactNode } from "react";

import { BarSpinner } from "#/components/Loaders";
import { useBusySpinner } from "#/lib/useBusySpinner";

export const GENERIC_ERROR = "Something went wrong. Try again in a moment.";

export const useDialogRun = () => {
  const busy = useBusySpinner();
  const [pending, setPending] = useState(false);
  const running = useRef(false);
  const [error, setError] = useState("");

  const run = async (
    done: () => void,
    action: () => Promise<unknown>,
    describe: (error: unknown) => string,
  ): Promise<boolean> => {
    if (running.current) return false;
    running.current = true;
    setPending(true);
    setError("");
    busy.begin();
    try {
      await action();
      await busy.settle();
      done();
      return true;
    } catch (e) {
      await busy.settle();
      setError(describe(e));
      running.current = false;
      setPending(false);
      return false;
    }
  };
  return { run, pending, spinning: pending && busy.shown, error, setError };
};

export const ErrorRow = ({ id, children }: { id?: string; children: ReactNode }) => (
  <span id={id} role="alert" className="text-danger-text text-[0.8125rem] font-semibold">
    {children}
  </span>
);

type FooterProps = {
  label: string;
  busyLabel: string;
  pending: boolean;
  spinning: boolean;
  danger?: boolean;
  idle?: boolean;
  onCancel: () => void;
};

export const Footer = ({
  label,
  busyLabel,
  pending,
  spinning,
  danger,
  idle,
  onCancel,
}: FooterProps) => (
  <div className="flex justify-end gap-2.5">
    <button
      type="button"
      aria-disabled={pending || undefined}
      className="lb-btn lb-btn--soft px-5.5"
      onClick={() => !pending && onCancel()}
    >
      Cancel
    </button>
    <button
      type="submit"
      aria-disabled={spinning || idle || undefined}
      className={clsx(
        "lb-btn min-w-32 px-6",
        danger ? "bg-danger-text text-danger-soft" : "lb-btn--primary",
      )}
    >
      {spinning ? <BarSpinner label={busyLabel} /> : label}
    </button>
  </div>
);
