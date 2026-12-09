import { Check } from "#/components/icons";

export const CoverBadge = () => (
  <span className="bg-frog text-on-frog absolute -right-1.25 -bottom-1.25 grid size-5 place-items-center rounded-full shadow-[0_0_0_2.5px_var(--badge-ring)]">
    <Check aria-hidden className="size-3" strokeWidth={3.4} />
    <span className="sr-only">In your library</span>
  </span>
);
