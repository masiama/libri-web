import { Plus, Search } from "#/components/icons";
import type { ScanMode } from "#/lib/scanMode";

const MODES = [
  { mode: "check", label: "Check", Icon: Search },
  { mode: "add", label: "Add", Icon: Plus },
] as const;

type ModeSwitchProps = {
  mode: ScanMode;
  onChange: (mode: ScanMode) => void;
};

export const ModeSwitch = ({ mode, onChange }: ModeSwitchProps) => (
  <div
    role="radiogroup"
    aria-label="Scan mode"
    className="flex h-11 w-49 shrink-0 gap-0.5 rounded-full bg-(--scan-row) p-1 md:w-55"
  >
    {MODES.map(({ mode: value, label, Icon }) => (
      <label
        key={value}
        className="font-display text-primary-ink has-checked:bg-primary has-checked:text-on-primary has-focus-visible:outline-focus flex h-9 min-w-0 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full text-[0.8125rem] font-semibold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 md:text-sm"
      >
        <input
          type="radio"
          name="scan-mode"
          value={value}
          checked={mode === value}
          onChange={() => onChange(value)}
          className="sr-only"
        />
        <Icon aria-hidden strokeWidth={2.4} className="size-4" />
        {label}
      </label>
    ))}
  </div>
);
