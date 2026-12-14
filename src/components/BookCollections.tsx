import { Link } from "@tanstack/react-router";
import clsx from "clsx";
import { Fragment, useMemo, useState } from "react";

import { CollectionPicker } from "#/components/CollectionPicker";
import { Folder } from "#/components/icons";
import { useListMyBookCollections, useListMyCollections } from "#/generated/api/endpoints";
import { buildTree, COLLECTION_SEARCH, pathOf, type CollectionNode } from "#/lib/collections";

const pathKey = (path: CollectionNode[]) => path.map((n) => n.name).join(" › ");

export const BookCollections = ({ isbn, title }: { isbn: string; title: string }) => {
  const lists = useListMyCollections();
  const member = useListMyBookCollections(isbn);
  const [picking, setPicking] = useState(false);

  const paths = useMemo(() => {
    if (!lists.data || !member.data) return [];
    const tree = buildTree(lists.data);
    return member.data
      .map((id) => pathOf(tree, id))
      .filter((path) => path.length > 0)
      .sort((a, b) => pathKey(a).localeCompare(pathKey(b)));
  }, [lists.data, member.data]);

  return (
    <section
      aria-label="Collections"
      className="flex basis-full flex-col items-stretch gap-2 text-left md:items-start"
    >
      {paths.length > 0 && (
        <>
          <h2 className="text-primary-ink m-0 text-xs font-semibold tracking-[0.6px] uppercase">
            In collections
          </h2>
          <ul className="m-0 flex list-none flex-col items-stretch gap-2 p-0 md:items-start">
            {paths.map((path) => (
              <li key={path[path.length - 1].id} className="max-w-full">
                <div className="bg-chrome flex max-w-full flex-wrap items-center rounded-full py-0 pr-1.5 pl-3.5 text-sm shadow-sm">
                  <Folder size={18} className="text-primary-ink mr-1.5 shrink-0" aria-hidden />
                  {path.map((node, i) => (
                    <Fragment key={node.id}>
                      {i > 0 && (
                        <span aria-hidden="true" className="text-muted">
                          ›
                        </span>
                      )}
                      <Link
                        to="/collections/$id"
                        params={{ id: String(node.id) }}
                        search={COLLECTION_SEARCH}
                        className={clsx(
                          "flex min-h-11 items-center rounded-full px-2 wrap-anywhere",
                          i === path.length - 1
                            ? "text-primary-ink font-bold"
                            : "text-ink font-semibold",
                        )}
                      >
                        {node.name}
                      </Link>
                    </Fragment>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      <button
        type="button"
        className="lb-btn lb-btn--lg bg-chrome text-ink pr-5.5 pl-4 font-semibold whitespace-nowrap shadow-sm max-md:w-full md:self-start"
        onClick={() => setPicking(true)}
      >
        <Folder size={18} aria-hidden />
        Add to collection
      </button>
      {picking && (
        <CollectionPicker isbn={isbn} bookTitle={title} onClose={() => setPicking(false)} />
      )}
    </section>
  );
};
