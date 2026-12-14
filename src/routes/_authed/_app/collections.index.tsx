import { createFileRoute } from "@tanstack/react-router";
import { useRef } from "react";

import { LibraryHeader } from "#/components/LibraryHeader";
import { LoadFailed } from "#/components/LoadFailed";
import { Logo } from "#/components/Logo";
import { useListMyCollections } from "#/generated/api/endpoints";
import { buildTree } from "#/lib/collections";

const EmptyCollections = () => (
  <div className="flex flex-col items-center gap-3.5 px-2 pt-10 pb-2 text-center md:gap-4 md:pt-16 md:pb-6">
    <Logo strokeWidth={30} className="my-2 h-auto w-25.5 md:w-30" />
    <h2 className="font-display m-0 text-[1.375rem] leading-[1.2] font-extrabold md:text-[1.625rem]">
      No collections yet
    </h2>
    <p className="lb-muted m-0 max-w-75 text-base leading-normal md:max-w-105 md:text-[1.0625rem]">
      Make one for a bookcase, a shelf or a genre. Then put books in it.
    </p>
  </div>
);

const BoxSkeleton = () => (
  <div
    aria-hidden="true"
    className="bg-surface flex min-w-0 flex-col gap-3.5 rounded-[22px] px-5 pt-4.5 pb-5 shadow-md"
  >
    <div className="flex min-h-11 flex-col justify-center gap-2.5">
      <div className="lb-skeleton-text w-2/5" style={{ height: 14 }} />
      <div className="lb-skeleton-text w-[55%]" />
    </div>
    <div className="flex gap-2 md:gap-2.5">
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="lb-skeleton h-18.5 w-12.5 shrink-0 md:h-28 md:w-19" />
      ))}
    </div>
  </div>
);

const Collections = () => {
  const { data, isFetching, isError, refetch } = useListMyCollections({ query: { retry: 2 } });
  const isLoading = isFetching && !data;
  const failed = isError && !data;
  const tree = data && buildTree(data);
  const retried = useRef(false);
  const focusAfterRetry = (el: HTMLButtonElement | null) => {
    if (!el || !retried.current) return;
    retried.current = false;
    el.focus();
  };

  return (
    <main className="lg:px-column flex flex-col gap-4 px-5 pt-5 pb-8 md:gap-6 md:px-8 md:pt-7 md:pb-10 lg:pt-8 lg:pb-16">
      <LibraryHeader active="collections" count={tree?.roots.length} />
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
        <EmptyCollections />
      ) : null}
    </main>
  );
};

export const Route = createFileRoute("/_authed/_app/collections/")({ component: Collections });
