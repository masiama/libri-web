import { Link } from "@tanstack/react-router";
import clsx from "clsx";
import { useState } from "react";

import { COLLECTION_SEARCH, type CollectionNode } from "#/lib/collections";

const PHONE_CHIPS = 3;
const WIDE_CHIPS = 6;

export const SubCollections = ({ items }: { items: CollectionNode[] }) => {
  const [expanded, setExpanded] = useState(false);
  const total = items.length;

  return (
    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2">
      {items.map((node, i) => (
        <Link
          key={node.id}
          to="/collections/$id"
          params={{ id: String(node.id) }}
          search={COLLECTION_SEARCH}
          className={clsx(
            "inline-flex min-h-11 items-center",
            !expanded &&
              (i >= WIDE_CHIPS ? "max-md:hidden md:hidden" : i >= PHONE_CHIPS && "max-md:hidden"),
          )}
        >
          <span className="bg-primary-soft text-primary-ink inline-flex min-h-8 max-w-full items-center gap-2 rounded-full px-3 py-1 text-[0.8125rem] font-semibold wrap-break-word">
            {node.name}
            <span className="text-xs">{node.totalCount}</span>
          </span>
        </Link>
      ))}
      {total > PHONE_CHIPS && (
        <button
          type="button"
          aria-expanded={expanded}
          className={clsx(
            "inline-flex min-h-11 cursor-pointer items-center border-0 bg-transparent p-0",
            total <= WIDE_CHIPS && "md:hidden",
          )}
          onClick={() => setExpanded(!expanded)}
        >
          <span className="text-ink inline-flex h-8 items-center rounded-full px-3 text-[0.8125rem] font-semibold shadow-[inset_0_0_0_1.5px_var(--field-line)]">
            {expanded ? (
              "Show fewer"
            ) : (
              <>
                <span className="md:hidden">+{total - PHONE_CHIPS} more</span>
                <span className="max-md:hidden">+{total - WIDE_CHIPS} more</span>
              </>
            )}
          </span>
        </button>
      )}
    </div>
  );
};
