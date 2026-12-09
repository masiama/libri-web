import clsx from "clsx";

import { Check } from "#/components/icons";

export const OwnedBadge = ({ className }: { className?: string }) => (
  <span
    aria-hidden="true"
    className={clsx(
      "bg-frog-text text-surface absolute grid place-items-center rounded-full shadow-[0_0_0_4px_var(--hero-bg)]",
      className,
    )}
  >
    <Check className="size-[55%]" strokeWidth={3.4} />
  </span>
);
