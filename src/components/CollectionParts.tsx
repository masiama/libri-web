import { Link } from "@tanstack/react-router";

import { ChevronLeft } from "#/components/icons";
import { Logo } from "#/components/Logo";
import { COLLECTION_SEARCH, type CollectionNode } from "#/lib/collections";

const BackPill = () => (
  <Link
    to="/collections"
    className="bg-surface text-ink mr-1.5 flex h-11 items-center gap-1 rounded-full pr-4 pl-2.5 text-[0.9375rem] font-semibold whitespace-nowrap shadow-sm"
  >
    <ChevronLeft size={18} aria-hidden />
    Collections
  </Link>
);

export const BackNav = () => (
  <nav aria-label="Breadcrumb" className="flex">
    <BackPill />
  </nav>
);

export const EmptyCollection = ({ onlyDirect }: { onlyDirect: boolean }) => (
  <div className="flex flex-col items-center gap-3.5 px-2 pt-10 pb-2 text-center md:gap-4 md:pt-16 md:pb-6">
    <Logo strokeWidth={30} className="my-2 h-auto w-25.5 md:w-30" />
    <h2 className="font-display m-0 text-[1.375rem] leading-[1.2] font-extrabold md:text-[1.625rem]">
      {onlyDirect ? "No books directly in this collection" : "This collection is empty"}
    </h2>
    <p className="lb-muted m-0 max-w-75 text-base leading-normal md:max-w-105 md:text-[1.0625rem]">
      {onlyDirect
        ? "Turn on Include sub-collections to see the books in the collections inside."
        : "Open My books, tap Select, pick books and add them here."}
    </p>
    {!onlyDirect && (
      <Link
        to="/"
        search={{ page: 1, sort: "newest" }}
        className="lb-btn lb-btn--primary mt-1.5 min-h-13 self-stretch md:mt-2 md:self-center md:px-7"
      >
        Go to My books
      </Link>
    )}
  </div>
);

export const Breadcrumb = ({ path }: { path: CollectionNode[] }) => (
  <nav
    aria-label="Breadcrumb"
    className="text-muted flex flex-wrap items-center gap-x-0.5 gap-y-0.5 text-sm"
  >
    <BackPill />
    {path.map((node, i) => (
      <span key={node.id} className="inline-flex max-w-full items-center">
        {i > 0 && <span aria-hidden="true">›</span>}
        {i === path.length - 1 ? (
          <span
            aria-current="page"
            className="text-ink flex min-h-11 max-w-60 items-center px-2 font-bold md:max-w-md"
          >
            <span className="truncate">{node.name}</span>
          </span>
        ) : (
          <Link
            to="/collections/$id"
            params={{ id: String(node.id) }}
            search={COLLECTION_SEARCH}
            className="text-primary-ink flex min-h-11 min-w-11 items-center justify-center px-2 py-1 font-semibold wrap-break-word"
          >
            {node.name}
          </Link>
        )}
      </span>
    ))}
  </nav>
);

export const IncludeSwitch = ({ on, onToggle }: { on: boolean; onToggle: () => void }) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    className="bg-surface text-ink flex h-11 cursor-pointer items-center gap-3 self-start rounded-full border-0 pr-1.5 pl-4 text-sm font-semibold whitespace-nowrap shadow-[inset_0_0_0_1.5px_var(--field-line)]"
    onClick={onToggle}
  >
    Include sub-collections
    <span
      aria-hidden="true"
      className={`relative h-8 w-13 shrink-0 rounded-full ${on ? "bg-primary" : "bg-field-line"}`}
    >
      <span
        className={`absolute top-0.75 size-6.5 rounded-full bg-white shadow-sm ${on ? "left-5.75" : "left-0.75"}`}
      />
    </span>
  </button>
);
