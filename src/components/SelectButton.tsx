import clsx from "clsx";

type SelectButtonProps = { selecting: boolean; onStart: () => void; onDone: () => void };

export const SelectButton = ({ selecting, onStart, onDone }: SelectButtonProps) => (
  <button
    type="button"
    className={clsx(
      "min-h-(--tap) cursor-pointer rounded-full border-0 px-4 text-sm font-semibold",
      selecting
        ? "bg-ink text-surface"
        : "bg-surface text-ink shadow-[inset_0_0_0_1.5px_var(--field-line)]",
    )}
    onClick={selecting ? onDone : onStart}
  >
    {selecting ? "Done" : "Select"}
  </button>
);
