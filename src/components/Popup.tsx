import clsx from "clsx";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from "react";

const wideQuery = "(min-width: 48rem)";

const subscribeWide = (onChange: () => void) => {
  const media = window.matchMedia(wideQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

const useWide = () =>
  useSyncExternalStore(subscribeWide, () => window.matchMedia(wideQuery).matches);

type PopupProps = {
  label: string;
  buttonLabel: string;
  buttonClassName: string;
  buttonContent: ReactNode;
  disabled?: boolean;
  menuClassName?: string;
  buttonRef?: RefObject<HTMLButtonElement | null>;
  children: (popup: { wide: boolean; close: () => void }) => ReactNode;
};

export const Popup = ({
  label,
  buttonLabel,
  buttonClassName,
  buttonContent,
  disabled,
  menuClassName,
  buttonRef,
  children,
}: PopupProps) => {
  const wide = useWide();
  const [open, setOpen] = useState(false);
  const [openedWide, setOpenedWide] = useState(wide);
  const root = useRef<HTMLDivElement>(null);
  const ownButton = useRef<HTMLButtonElement>(null);
  const button = buttonRef ?? ownButton;
  const menu = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ from: number; by: number }>(null);

  if (wide !== openedWide) {
    setOpenedWide(wide);
    setOpen(false);
  }

  useEffect(() => {
    if (!open || !wide) return;
    menu.current?.querySelector<HTMLElement>('[role^="menuitem"]')?.focus();
    const onClick = (e: MouseEvent) => {
      if (root.current?.contains(e.target as Node)) return;
      setOpen(false);
      if (document.activeElement === document.body) button.current?.focus();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [open, wide, button]);

  const onMenuKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" || e.key === "Tab") setOpen(false);
    if (e.key === "Escape") return button.current?.focus();
    if (e.key === "Tab") return;
    const items = [...menu.current!.querySelectorAll<HTMLElement>('[role^="menuitem"]')];
    const at = items.indexOf(document.activeElement as HTMLElement);
    const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: -1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    items.at(next % items.length)?.focus();
  };

  const closeSheet = () => sheet.current?.classList.add("lb-sheet--closing");

  const close = () => {
    if (!wide) return closeSheet();
    setOpen(false);
    button.current?.focus();
  };

  const onSheetAnimationEnd = (e: React.AnimationEvent<HTMLDialogElement>) => {
    if (e.animationName === "lb-sheet-out") e.currentTarget.close();
  };

  const onSheetClose = (e: React.SyntheticEvent<HTMLDialogElement>) => {
    e.currentTarget.classList.remove("lb-sheet--closing");
    e.currentTarget.style.transform = "";
    setOpen(false);
  };

  const onSheetClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target !== e.currentTarget) return;
    const r = e.currentTarget.getBoundingClientRect();
    const inside =
      r.top <= e.clientY && e.clientY <= r.bottom && r.left <= e.clientX && e.clientX <= r.right;
    if (!inside) closeSheet();
  };

  const onSheetPointerDown = (e: React.PointerEvent<HTMLDialogElement>) => {
    if ((e.target as Element).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.style.transition = "none";
    drag.current = { from: e.clientY, by: 0 };
  };

  const onSheetPointerMove = (e: React.PointerEvent<HTMLDialogElement>) => {
    if (!drag.current) return;
    drag.current.by = Math.max(0, e.clientY - drag.current.from);
    e.currentTarget.style.transform = `translateY(${drag.current.by}px)`;
  };

  const onSheetPointerUp = (e: React.PointerEvent<HTMLDialogElement>) => {
    if (!drag.current) return;
    const { by } = drag.current;
    drag.current = null;
    e.currentTarget.style.transition = "";
    if (by > e.currentTarget.offsetHeight / 4) closeSheet();
    else e.currentTarget.style.transform = "";
  };

  // oxlint-disable-next-line react/refs -- close reads refs only when an item is clicked
  const content = children({ wide, close });

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        type="button"
        className={buttonClassName}
        aria-label={buttonLabel}
        aria-haspopup={wide ? "menu" : "dialog"}
        aria-expanded={open}
        aria-disabled={disabled || undefined}
        onClick={() => {
          if (disabled) return;
          if (!wide) sheet.current?.showModal();
          setOpen(!open);
        }}
      >
        {buttonContent}
      </button>
      {wide && open && (
        <div
          ref={menu}
          role="menu"
          aria-label={label}
          tabIndex={-1}
          className={clsx("lb-menu", menuClassName)}
          onKeyDown={onMenuKeyDown}
        >
          {content}
        </div>
      )}
      {!wide && (
        // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- Backdrop click and drag to dismiss; Esc goes through onCancel
        <dialog
          ref={sheet}
          aria-label={label}
          className="lb-sheet"
          onClick={onSheetClick}
          onCancel={(e) => {
            e.preventDefault();
            closeSheet();
          }}
          onAnimationEnd={onSheetAnimationEnd}
          onClose={onSheetClose}
          onPointerDown={onSheetPointerDown}
          onPointerMove={onSheetPointerMove}
          onPointerUp={onSheetPointerUp}
          onPointerCancel={onSheetPointerUp}
        >
          <div className="lb-sheet__grip" aria-hidden="true" />
          {content}
        </dialog>
      )}
    </div>
  );
};
