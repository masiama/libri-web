import clsx from "clsx";

import { ArrowDownUp, Check, ChevronDown } from "#/components/icons";
import { Popup } from "#/components/Popup";

type SortOption<K extends string> = { key: K; label: string; short?: string };

type SortMenuProps<K extends string> = {
  options: SortOption<K>[];
  value: K;
  loading: boolean;
  onChange: (key: K) => void;
};

export const SortMenu = <K extends string>({
  options,
  value,
  loading,
  onChange,
}: SortMenuProps<K>) => {
  const current = options.find((o) => o.key === value) ?? options[0];
  const shown = current.short ?? current.label;

  return (
    <div>
      <Popup
        label="Sort by"
        buttonLabel={`Sort: ${shown}`}
        buttonClassName="bg-surface text-ink grid size-(--tap) cursor-pointer place-items-center rounded-full border-0 shadow-[inset_0_0_0_1.5px_var(--field-line)] aria-disabled:cursor-not-allowed aria-disabled:opacity-50 md:flex md:w-auto md:gap-2 md:px-3.5 md:text-sm md:font-semibold"
        buttonContent={
          <>
            <ArrowDownUp size={20} className="md:size-4.5" aria-hidden />
            <span className="max-md:hidden">{shown}</span>
            <ChevronDown size={16} strokeWidth={2.2} className="max-md:hidden" aria-hidden />
          </>
        }
        disabled={loading}
        menuClassName="z-20 top-[calc(100%+8px)] w-60 rounded-[20px] border-0 p-2 shadow-md"
      >
        {({ wide, close }) => (
          <>
            {!wide && (
              <h2 className="font-display m-0 px-1 pt-2.5 pb-2 text-base font-semibold">Sort by</h2>
            )}
            {options.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                role={wide ? "menuitemradio" : undefined}
                aria-checked={wide ? key === value : undefined}
                aria-current={!wide && key === value ? "true" : undefined}
                tabIndex={wide ? -1 : undefined}
                className={clsx(
                  "lb-menu__item my-px flex items-center gap-2.5 rounded-[14px] px-4 md:min-h-11",
                  key === value ? "bg-primary-soft text-primary-ink font-bold" : "font-medium",
                )}
                onClick={() => {
                  close();
                  if (key !== value) onChange(key);
                }}
              >
                <span className="flex-1">{label}</span>
                {key === value && <Check size={18} strokeWidth={3} aria-hidden />}
              </button>
            ))}
          </>
        )}
      </Popup>
    </div>
  );
};
