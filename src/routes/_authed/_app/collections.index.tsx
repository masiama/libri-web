import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";

import { BoxSkeleton, CollectionBox } from "#/components/CollectionBox";
import { LibraryHeader } from "#/components/LibraryHeader";
import { LoadFailed } from "#/components/LoadFailed";
import { Logo } from "#/components/Logo";
import { NameDialog } from "#/components/NameDialog";
import { NewCollection } from "#/components/NewCollection";
import { useListMyCollections } from "#/generated/api/endpoints";
import { buildTree, descendantIds } from "#/lib/collections";
import { useCollectionMutations } from "#/lib/useCollectionMutations";

const Collections = () => {
  const { data, isFetching, isError, refetch } = useListMyCollections({ query: { retry: 2 } });
  const isLoading = isFetching && !data;
  const failed = isError && !data;
  const tree = useMemo(() => data && buildTree(data), [data]);
  const [creating, setCreating] = useState(false);
  const newButton = useRef<HTMLButtonElement>(null);
  const { create } = useCollectionMutations();
  const retried = useRef(false);
  const focusAfterRetry = (el: HTMLButtonElement | null) => {
    if (!el || !retried.current) return;
    retried.current = false;
    el.focus();
  };

  return (
    <main className="lg:px-column flex flex-col gap-4 px-5 pt-5 pb-8 md:gap-6 md:px-8 md:pt-7 md:pb-10 lg:pt-8 lg:pb-16">
      <LibraryHeader
        active="collections"
        count={tree?.roots.length}
        controls={
          !failed && (
            <NewCollection
              variant="bar"
              ref={newButton}
              disabled={isLoading}
              onClick={() => setCreating(true)}
            />
          )
        }
      />
      {failed ? (
        <div role="alert" className="lb-state">
          <LoadFailed
            title="Collections didn’t load"
            buttonRef={focusAfterRetry}
            onRetry={() => {
              retried.current = true;
              void refetch();
            }}
          />
        </div>
      ) : isLoading ? (
        <div aria-busy="true" className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 3 }, (_, i) => (
            <BoxSkeleton key={i} />
          ))}
        </div>
      ) : tree?.roots.length === 0 ? (
        <div className="flex flex-col items-center gap-3.5 px-2 pt-10 pb-2 text-center md:gap-4 md:pt-16 md:pb-6">
          <Logo strokeWidth={30} className="my-2 h-auto w-25.5 md:w-30" />
          <h2 className="font-display m-0 text-[1.375rem] leading-[1.2] font-extrabold md:text-[1.625rem]">
            No collections yet
          </h2>
          <p className="lb-muted m-0 max-w-75 text-base leading-normal md:max-w-105 md:text-[1.0625rem]">
            Make one for a bookcase, a shelf or a genre. Then put books in it.
          </p>
          <NewCollection variant="hero" onClick={() => setCreating(true)} />
        </div>
      ) : (
        <div className="grid items-start gap-4 md:grid-cols-2">
          {tree?.roots.map((node) => (
            <CollectionBox key={node.id} node={node} inside={descendantIds(tree, node.id).length} />
          ))}
        </div>
      )}
      {creating && (
        <NameDialog
          title="New collection"
          subtitle="At the top level"
          submitLabel="Create"
          busyLabel="Creating"
          onSubmit={(name) => create(name, null)}
          onClose={() => {
            setCreating(false);
            newButton.current?.focus();
          }}
        />
      )}
    </main>
  );
};

export const Route = createFileRoute("/_authed/_app/collections/")({ component: Collections });
