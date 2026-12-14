import clsx from "clsx";
import {
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  type MouseEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";

import { X } from "#/components/icons";

export type ModalHandle = { close: () => void };

type ModalProps = {
  title: string;
  subtitle?: ReactNode;
  onClose: () => void;
  locked?: boolean;
  compact?: boolean;
  initialFocus?: RefObject<HTMLElement | null>;
  ref?: Ref<ModalHandle>;
};

const closeOnBackdrop = (e: MouseEvent<HTMLDialogElement>) => {
  if (e.target !== e.currentTarget) return;
  const r = e.currentTarget.getBoundingClientRect();
  const inside =
    r.top <= e.clientY && e.clientY <= r.bottom && r.left <= e.clientX && e.clientX <= r.right;
  if (!inside) e.currentTarget.close();
};

export const Modal = ({
  title,
  subtitle,
  onClose,
  locked,
  compact,
  initialFocus,
  ref,
  children,
}: React.PropsWithChildren<ModalProps>) => {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  useImperativeHandle(ref, () => ({ close: () => dialog.current?.close() }), []);

  // A modal dialog has no declarative open prop: showModal() is the only way to get the backdrop,
  // the focus trap and Esc handling.
  useEffect(() => {
    const el = dialog.current;
    if (!el || el.open) return;
    el.showModal();
    initialFocus?.current?.focus();
  }, [initialFocus]);

  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- Backdrop click only; Esc is handled by the dialog itself
    <dialog
      ref={dialog}
      aria-labelledby={id}
      className="lb-modal flex flex-col gap-3.5 md:gap-4"
      onClick={(e) => !locked && closeOnBackdrop(e)}
      onCancel={(e) => locked && e.preventDefault()}
      onClose={onClose}
    >
      <div className="lb-sheet__grip md:hidden" aria-hidden="true" />
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h2
            id={id}
            className={clsx(
              "font-display m-0 text-base font-semibold wrap-break-word",
              !compact && "md:text-lg",
            )}
          >
            {title}
          </h2>
          {subtitle && <div className="text-muted mt-0.5 text-[0.8125rem]">{subtitle}</div>}
        </div>
        <button
          type="button"
          aria-label="Close"
          aria-disabled={locked || undefined}
          className="text-muted -mt-1.5 -mr-1.5 grid size-11 cursor-pointer place-items-center rounded-full border-0 bg-transparent max-md:hidden"
          onClick={() => !locked && dialog.current?.close()}
        >
          <X size={20} aria-hidden />
        </button>
      </div>
      {children}
    </dialog>
  );
};
