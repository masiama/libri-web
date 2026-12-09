import clsx from "clsx";
import { useEffect, useRef, useState } from "react";

import { TriangleAlert } from "#/components/icons";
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
      className="lb-field"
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
      <label htmlFor="manual-code" className="lb-field__label pl-1">
        <span className="md:hidden">Or type the barcode number</span>
        <span className="max-md:hidden">Type or scan a barcode</span>
      </label>
      <div className="relative">
        <input
          ref={input}
          id="manual-code"
          className={clsx(
            "lb-input lb-input--mono aria-invalid:border-danger h-13 rounded-ui-md bg-(--scan-panel) pl-4 aria-invalid:border-2 md:h-13.5",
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
            "lb-btn absolute top-1/2 right-1.5 min-h-(--tap) -translate-y-1/2 rounded-ui-sm px-4 text-sm",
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
          className="bg-danger-soft mt-2.5 flex flex-col gap-2.5 rounded-2xl p-3.5 text-(--scan-danger-ink)"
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
            className="rounded-xl"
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
      <p className="lb-field__hint mt-1 leading-[1.4] max-md:hidden">
        <span className="xl:hidden">Bluetooth scanners type here too.</span>
        <span className="max-xl:hidden">
          USB and Bluetooth barcode scanners type straight into this box. Press Enter or Find.
        </span>
      </p>
    </form>
  );
};
