import clsx from "clsx";
import { useEffect, useRef, useState } from "react";

import { Keyboard, TriangleAlert } from "#/components/icons";
import { BarSpinner } from "#/components/Loaders";
import { suggestIsbnFix } from "#/lib/ean13";

import { SuggestFix } from "./cards";

const clean = (value: string) => value.replace(/[\s-]/g, "");

const isDesktop = () => matchMedia("(min-width: 68.75rem) and (pointer: fine)").matches;

type ManualFieldProps = {
  onFind: (code: string) => Promise<boolean>;
  looking: boolean;
};

export const ManualField = ({ onFind, looking }: ManualFieldProps) => {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<{ fix: string; n: number }>();
  const fix = error?.fix;

  useEffect(() => {
    if (isDesktop()) input.current?.focus();
  }, []);

  const find = (field: HTMLInputElement, code: string) => {
    if (document.activeElement === field) field.select();
    void onFind(code).then((found) => {
      if (found && clean(field.value) === code) field.value = "";
    });
  };

  return (
    <form
      className="lb-field mx-3 md:mx-0 md:rounded-3xl md:bg-(--scan-panel) md:p-4.5 lg:gap-2.5 lg:rounded-xl lg:p-5.5"
      onSubmit={(e) => {
        e.preventDefault();
        const field = input.current;
        if (!field) return;
        const code = clean(field.value);
        if (!code) return;
        const bad = suggestIsbnFix(code);
        setError((prev) => (bad ? { fix: bad, n: (prev?.n ?? 0) + 1 } : undefined));
        if (isDesktop()) field.focus();
        if (bad) void onFind(code);
        else find(field, code);
      }}
    >
      <label
        htmlFor="manual-code"
        className="lb-field__label xl:font-display pl-1 md:pl-0 md:text-[0.9375rem]"
      >
        <span className="md:hidden">Or type the barcode number</span>
        <span className="max-md:hidden">Type or scan a barcode</span>
      </label>
      <p className="lb-field__hint max-xl:order-last max-md:hidden xl:text-sm">
        <span className="xl:hidden">Bluetooth scanners type here too.</span>
        <span className="max-xl:hidden">
          USB and Bluetooth barcode scanners type straight into this box. Press Enter or Find.
        </span>
      </p>
      <div className="relative">
        <Keyboard
          size={18}
          aria-hidden
          className="text-muted pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 max-[359px]:hidden md:hidden"
        />
        <input
          ref={input}
          id="manual-code"
          className={clsx(
            "lb-input lb-input--mono aria-invalid:border-danger h-(--control-h-lg) rounded-md pl-10 aria-invalid:border-2 max-[359px]:pl-4 md:h-13.5 md:bg-(--scan-surface) md:pl-4 md:text-[1.0625rem] xl:h-14 xl:text-lg",
            looking ? "pr-40" : "pr-17",
          )}
          inputMode="numeric"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          placeholder="ISBN or barcode number"
          onInput={() => setError(undefined)}
          aria-invalid={fix ? true : undefined}
          aria-describedby={fix ? "manual-code-error" : undefined}
          onBlur={(e) => {
            if (!e.relatedTarget && isDesktop()) e.currentTarget.focus();
          }}
        />
        <button
          type="submit"
          aria-disabled={looking}
          className={clsx(
            "lb-btn absolute top-1/2 right-1.5 min-h-(--tap) -translate-y-1/2 rounded-sm px-3.5 text-sm md:px-4 md:text-[0.9375rem] xl:px-4.5",
            looking ? "text-muted bg-surface-2 gap-2 [&_output]:h-4.5" : "lb-btn--primary",
          )}
        >
          {looking ? (
            <>
              <BarSpinner label="Looking" />
              Looking…
            </>
          ) : (
            "Find"
          )}
        </button>
      </div>
      {error && (
        <div
          key={error.n}
          role="alert"
          className="bg-danger-soft flex flex-col gap-2.5 rounded-2xl p-3.5 text-(--scan-danger-ink)"
        >
          <p
            id="manual-code-error"
            className="text-danger flex items-center gap-2 text-sm font-bold"
          >
            <TriangleAlert size={16} strokeWidth={2.2} aria-hidden />
            Check digit doesn’t match
          </p>
          <SuggestFix
            fix={error.fix}
            className="rounded-[12px]"
            onUse={() => {
              const field = input.current;
              if (!field) return;
              field.value = error.fix;
              setError(undefined);
              if (isDesktop()) field.focus();
              find(field, error.fix);
            }}
          />
        </div>
      )}
    </form>
  );
};
