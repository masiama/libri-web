import clsx from "clsx";
import type { Ref } from "react";

import { Plus } from "#/components/icons";

type NewCollectionProps = {
  variant: "bar" | "hero";
  disabled?: boolean;
  ref?: Ref<HTMLButtonElement>;
  onClick: () => void;
};

export const NewCollection = ({ variant, disabled, ref, onClick }: NewCollectionProps) => (
  <button
    type="button"
    ref={ref}
    aria-disabled={disabled || undefined}
    className={clsx(
      "lb-btn lb-btn--primary font-bold",
      variant === "bar"
        ? "aria-disabled:bg-primary aria-disabled:text-on-primary min-h-11 pr-4.5 pl-3.5 text-sm whitespace-nowrap aria-disabled:opacity-50"
        : "mt-1.5 min-h-13 self-stretch md:mt-2 md:self-center md:pr-7 md:pl-5.5",
    )}
    onClick={() => !disabled && onClick()}
  >
    <Plus size={variant === "bar" ? 18 : 20} aria-hidden />
    New collection
  </button>
);
