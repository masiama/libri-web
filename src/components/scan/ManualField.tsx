import { useEffect, useRef, useState } from "react";

import { Keyboard } from "#/components/icons";
import { suggestIsbnFix } from "#/lib/ean13";

import { DidYouMean } from "./cards";

const isDesktop = () => matchMedia("(min-width: 68.75rem) and (pointer: fine)").matches;

export const ManualField = ({ onFind }: { onFind: (code: string) => void }) => {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<{ fix: string; n: number }>();
  const fix = error?.fix;

  useEffect(() => {
    if (isDesktop()) input.current?.focus();
  }, []);

  return (
    <form
      className="lb-field mx-3 md:mx-0 md:rounded-3xl md:bg-(--scan-panel) md:p-4.5 lg:gap-2.5 lg:rounded-xl lg:p-5.5"
      onSubmit={(e) => {
        e.preventDefault();
        if (!input.current) return;
        const code = input.current.value.replace(/[\s-]/g, "");
        if (!code) return;
        onFind(code);
        const bad = suggestIsbnFix(code);
        setError((prev) => (bad ? { fix: bad, n: (prev?.n ?? 0) + 1 } : undefined));
        if (!bad) e.currentTarget.reset();
        if (isDesktop()) input.current.focus();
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
          className="lb-input lb-input--mono aria-invalid:border-danger h-(--control-h-lg) rounded-md pr-17 pl-10 max-[359px]:pl-4 md:h-13.5 md:bg-(--scan-surface) md:pl-4 md:text-[1.0625rem] xl:h-14 xl:text-lg"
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
          className="lb-btn lb-btn--primary absolute top-1/2 right-1.5 min-h-(--tap) -translate-y-1/2 rounded-sm px-3.5 text-sm md:px-4 md:text-[0.9375rem] xl:px-4.5"
        >
          Find
        </button>
      </div>
      {error && (
        <p
          key={error.n}
          id="manual-code-error"
          role="alert"
          className="text-danger-text m-0 pl-1 text-[0.8125rem] leading-[1.4] font-semibold md:pl-0"
        >
          Check digit doesn’t match. <DidYouMean fix={error.fix} />
        </p>
      )}
    </form>
  );
};
