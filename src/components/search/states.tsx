import clsx from "clsx";
import type { ComponentProps } from "react";

import { ConfusedDino } from "#/components/Dino";
import { Search, X } from "#/components/icons";

type SearchBoxProps = ComponentProps<"input"> & {
  value: string;
  onClear: () => void;
};

export const SearchBox = ({ onClear, className, children, ...input }: SearchBoxProps) => (
  <label className={clsx("lb-search", className)}>
    <Search size={20} aria-hidden />
    <input type="search" enterKeyHint="search" className="peer" {...input} />
    {input.value ? (
      <button
        type="button"
        aria-label="Clear search"
        className="grid size-(--tap) shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 text-inherit"
        onClick={onClear}
      >
        <span className="bg-surface-2 text-ink grid size-9 place-items-center rounded-full">
          <X size={18} strokeWidth={2} aria-hidden />
        </span>
      </button>
    ) : (
      children
    )}
  </label>
);

export const FindAnyBook = () => (
  <div className="flex flex-col items-center gap-3 px-8 pt-14 text-center md:gap-2 md:px-6 md:py-7">
    <div className="bg-primary-soft text-primary-ink grid size-18 place-items-center rounded-full md:size-14">
      <Search className="size-8 md:size-6.5" aria-hidden />
    </div>
    <h2 className="mt-2 mb-0 text-xl leading-[1.3] font-bold md:mt-1.5 md:text-lg">
      Find any book
    </h2>
    <p className="m-0 max-w-72.5 text-[1.0625rem] leading-[1.55] md:max-w-85 md:text-base">
      Type a title or an author, or paste an ISBN.
    </p>
  </div>
);

export const NoBooks = ({ q }: { q: string }) => (
  <div className="flex flex-col items-center gap-4 px-8 pt-10 text-center md:gap-3.5 md:px-6 md:pt-6 md:pb-7">
    <ConfusedDino size={104} className="md:h-auto md:w-21" />
    <h2 className="font-display m-0 text-[1.375rem] leading-tight font-extrabold md:text-xl">
      No books found
    </h2>
    <p className="bg-primary-soft text-primary-ink m-0 max-w-75 rounded-[14px] px-4 py-2.5 text-base leading-[1.4] font-semibold wrap-anywhere md:max-w-full md:truncate md:py-2">
      “{q}”
    </p>
    <p className="m-0 max-w-72.5 text-[1.0625rem] leading-[1.6] md:max-w-75 md:text-base">
      Check the spelling, or try just the author’s surname.
    </p>
  </div>
);
