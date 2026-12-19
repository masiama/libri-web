import clsx from "clsx";
import { useEffect, useRef } from "react";

import { Check, CircleAlert } from "#/components/icons";
import { dismissToast, pauseToast, resumeToast, useToast } from "#/lib/toast";

// A manual popover, so it also shows above an open modal dialog.
export const Toaster = () => {
  const toast = useToast();
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = el.current!;
    const shown = node.matches(":popover-open");
    if (toast && !shown) node.showPopover();
    if (!toast && shown) node.hidePopover();
  }, [toast]);

  return (
    <>
      <output className="lb-sr-only">{toast?.message}</output>
      <div
        ref={el}
        popover="manual"
        className={clsx(
          "bg-surface text-ink fixed inset-auto bottom-28 left-1/2 m-0 w-max max-w-[calc(100%-2.5rem)] -translate-x-1/2 items-center gap-3 rounded-[20px] border-0 py-1.5 pl-4.5 text-[0.9375rem] font-semibold shadow-md open:flex",
          toast?.action ? "pr-1.5" : "pr-4.5",
        )}
        onPointerEnter={pauseToast}
        onPointerLeave={resumeToast}
        onFocus={pauseToast}
        onBlur={resumeToast}
      >
        {toast && (
          <>
            {toast.error ? (
              <CircleAlert size={20} className="text-danger shrink-0" aria-hidden />
            ) : (
              <Check size={20} className="shrink-0" aria-hidden />
            )}
            <span className="min-w-0 py-2">{toast.message}</span>
            {toast.action && (
              <button
                type="button"
                className="bg-primary-soft text-primary-ink min-h-11 shrink-0 cursor-pointer rounded-full border-0 px-4 text-sm font-bold"
                onClick={() => {
                  toast.action?.run();
                  dismissToast();
                }}
              >
                {toast.action.label}
              </button>
            )}
          </>
        )}
      </div>
    </>
  );
};
