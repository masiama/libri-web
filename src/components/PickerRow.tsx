import clsx from "clsx";
import { useState } from "react";

import { Check, ChevronRight } from "#/components/icons";
import { BarSpinner } from "#/components/Loaders";
import type { CollectionNode } from "#/lib/collections";
import { useBusySpinner } from "#/lib/useBusySpinner";

type PickerRowProps = {
  node: CollectionNode;
  depth?: number;
  checked: boolean;
  expanded?: boolean;
  parents?: string;
  onExpand?: () => void;
  onToggle: (id: number) => Promise<void>;
};

export const PickerRow = ({
  node,
  depth = 0,
  checked,
  expanded,
  parents,
  onExpand,
  onToggle,
}: PickerRowProps) => {
  const busy = useBusySpinner();
  const [saving, setSaving] = useState(false);

  const toggle = async () => {
    if (saving) return;
    setSaving(true);
    busy.begin();
    await onToggle(node.id);
    await busy.settle();
    setSaving(false);
  };

  return (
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
          aria-disabled={saving || undefined}
          className="sr-only"
          onChange={toggle}
        />
        <span className="grid size-11 shrink-0 place-items-center">
          {saving && busy.shown ? (
            <BarSpinner label={checked ? "Removing" : "Adding"} />
          ) : (
            <span
              aria-hidden="true"
              className="bg-surface text-on-primary group-has-checked:bg-primary grid size-6 place-items-center rounded-[7px] shadow-[inset_0_0_0_2px_var(--field-line)] group-has-checked:shadow-none"
            >
              {checked && <Check size={16} strokeWidth={3} />}
            </span>
          )}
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
};
