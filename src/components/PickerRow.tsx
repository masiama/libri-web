import clsx from "clsx";

import { Check, ChevronRight, Minus } from "#/components/icons";
import type { CollectionNode } from "#/lib/collections";

type PickerRowProps = {
  node: CollectionNode;
  depth?: number;
  checked: boolean;
  partial?: boolean;
  locked?: boolean;
  expanded?: boolean;
  parents?: string;
  onExpand?: () => void;
  onToggle: (id: number) => void;
};

export const PickerRow = ({
  node,
  depth = 0,
  checked,
  partial,
  locked,
  expanded,
  parents,
  onExpand,
  onToggle,
}: PickerRowProps) => (
  <li className="flex items-center" style={{ paddingLeft: depth * 20 }}>
    {onExpand !== undefined &&
      (node.children.length > 0 ? (
        <button
          type="button"
          aria-expanded={expanded}
          aria-label={`${expanded ? "Collapse" : "Expand"} ${node.name}`}
          className="text-muted grid h-11 w-9 shrink-0 cursor-pointer place-items-center border-0 bg-transparent p-0"
          onClick={onExpand}
        >
          <ChevronRight
            size={18}
            aria-hidden
            className={clsx("transition-transform", expanded && "rotate-90")}
          />
        </button>
      ) : (
        <span className="w-9 shrink-0" />
      ))}
    <label
      className={clsx(
        "group has-checked:bg-primary-soft has-focus-visible:outline-focus flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 rounded-xl pr-2 has-focus-visible:outline-3 has-focus-visible:outline-offset-2",
        parents === undefined ? "min-h-11" : "min-h-13",
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        ref={(el) => {
          if (el) el.indeterminate = !!partial;
        }}
        aria-disabled={locked || undefined}
        className="sr-only"
        onChange={() => !locked && onToggle(node.id)}
      />
      <span className="grid size-11 shrink-0 place-items-center">
        <span
          aria-hidden="true"
          className={clsx(
            "text-on-primary group-has-checked:bg-primary grid size-6 place-items-center rounded-[7px] group-has-checked:shadow-none",
            partial ? "bg-primary" : "bg-surface shadow-[inset_0_0_0_2px_var(--field-line)]",
          )}
        >
          {checked && <Check size={16} strokeWidth={3} />}
          {partial && <Minus size={16} strokeWidth={3} />}
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[0.9375rem] font-medium wrap-break-word group-has-checked:font-bold">
          {node.name}
        </span>
        {parents && <span className="text-muted block text-[0.8125rem]">{parents}</span>}
      </span>
      <span className="text-muted text-[0.8125rem]">{node.totalCount}</span>
    </label>
  </li>
);
