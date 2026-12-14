import { useQueryClient } from "@tanstack/react-query";
import { useMemo, useRef, useState } from "react";

import { errorStatus } from "#/api/mutator";
import { ErrorRow, GENERIC_ERROR } from "#/components/DialogParts";
import { CircleAlert, Plus } from "#/components/icons";
import { BarSpinner } from "#/components/Loaders";
import { LoadFailed } from "#/components/LoadFailed";
import { Modal, type ModalHandle } from "#/components/Modal";
import { NameDialog } from "#/components/NameDialog";
import { PickerRow } from "#/components/PickerRow";
import { SearchBox } from "#/components/search/states";
import {
  getListMyBookCollectionsQueryKey,
  useAddMyCollectionBooks,
  useListMyBookCollections,
  useListMyCollections,
  useRemoveMyCollectionBook,
} from "#/generated/api/endpoints";
import { buildTree, pathOf, type CollectionNode, type CollectionTree } from "#/lib/collections";
import { plural } from "#/lib/plural";
import { useCollectionMutations } from "#/lib/useCollectionMutations";

const PICKER_ERROR_CLASS =
  "bg-danger-soft text-danger-text m-2 flex items-center gap-2 rounded-2xl py-1.5 pr-1.5 pl-3.5 text-sm font-semibold";

const visibleRows = (nodes: CollectionNode[], open: Set<number>, depth = 0) =>
  nodes.flatMap((node): { node: CollectionNode; depth: number }[] => [
    { node, depth },
    ...(open.has(node.id) ? visibleRows(node.children, open, depth + 1) : []),
  ]);

const parentNames = (tree: CollectionTree, id: number) =>
  pathOf(tree, id)
    .slice(0, -1)
    .map((n) => n.name)
    .join(" › ");

type CollectionPickerProps = { isbn: string; bookTitle: string; onClose: () => void };

export const CollectionPicker = ({ isbn, bookTitle, onClose }: CollectionPickerProps) => {
  const queryClient = useQueryClient();
  const lists = useListMyCollections({ query: { retry: 2 } });
  const member = useListMyBookCollections(isbn, { query: { retry: 2 } });
  const add = useAddMyCollectionBooks();
  const remove = useRemoveMyCollectionBook();
  const { create, refresh } = useCollectionMutations();
  const modal = useRef<ModalHandle>(null);
  const search = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [opened, setOpened] = useState<Set<number> | null>(null);
  const [failedId, setFailedId] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const tree = useMemo(() => lists.data && buildTree(lists.data), [lists.data]);
  const ids = useMemo(() => new Set(member.data), [member.data]);
  const initiallyOpen = useMemo(
    () =>
      new Set(
        tree &&
          [...ids].flatMap((id) =>
            pathOf(tree, id)
              .slice(0, -1)
              .map((n) => n.id),
          ),
      ),
    [tree, ids],
  );
  const open = opened ?? initiallyOpen;
  const term = query.trim().toLowerCase();

  const setMember = async (id: number, adding: boolean) => {
    if (adding) await add.mutateAsync({ id, data: { isbns: [isbn] } });
    else await remove.mutateAsync({ id, params: { isbn } });
    queryClient.setQueryData<number[]>(getListMyBookCollectionsQueryKey(isbn), (old = []) =>
      adding ? [...old, id].sort((a, b) => a - b) : old.filter((x) => x !== id),
    );
    void refresh();
  };

  const toggle = async (id: number) => {
    setFailedId(null);
    try {
      await setMember(id, !ids.has(id));
    } catch {
      setFailedId(id);
    }
  };

  const toggleOpen = (id: number) => {
    const next = new Set(open);
    if (!next.delete(id)) next.add(id);
    setOpened(next);
  };

  const createFromSearch = async () => {
    setCreateError("");
    let created;
    try {
      created = await create(query.trim(), null);
    } catch (e) {
      setCreateError(
        errorStatus(e) === 409 ? "A collection with this name already exists." : GENERIC_ERROR,
      );
      return;
    }
    setQuery("");
    search.current?.focus();
    await toggle(created.id);
  };

  const loading = lists.isPending || member.isPending;
  const failed = !loading && (!tree || member.data === undefined);
  const matches =
    tree && term ? [...tree.byId.values()].filter((n) => n.name.toLowerCase().includes(term)) : [];
  const rows = tree && !term ? visibleRows(tree.roots, open) : [];

  return (
    <>
      <Modal
        ref={modal}
        compact
        title="Add to collection"
        subtitle={
          <>
            {bookTitle} ·{" "}
            {ids.size === 0
              ? "in no collection"
              : `in ${plural(ids.size, "collection", "collections")}`}
          </>
        }
        initialFocus={search}
        onClose={onClose}
      >
        <SearchBox
          ref={search}
          className="px-3.5 [&_input]:text-[0.9375rem]"
          value={query}
          aria-label="Search collections"
          placeholder="Search collections"
          onChange={(e) => {
            setQuery(e.target.value);
            setCreateError("");
          }}
          onClear={() => {
            setQuery("");
            setCreateError("");
          }}
        />
        <div className="h-[min(58dvh,26rem)] overflow-auto">
          {failedId !== null && tree && (
            <div role="alert" className={PICKER_ERROR_CLASS}>
              <CircleAlert size={18} className="text-danger shrink-0" aria-hidden />
              <span className="min-w-0 flex-1">
                Couldn’t update “{tree.byId.get(failedId)?.name}”.
              </span>
              <button
                type="button"
                className="lb-btn bg-danger-text text-danger-soft px-3.5 text-sm font-bold"
                onClick={() => {
                  search.current?.focus();
                  void toggle(failedId);
                }}
              >
                Try again
              </button>
            </div>
          )}
          {loading ? (
            <div className="text-muted grid h-full place-items-center [&_.lb-barspin]:h-8">
              <BarSpinner label="Loading collections" />
            </div>
          ) : failed ? (
            <div role="alert" className="lb-state">
              <LoadFailed
                title="Collections didn’t load"
                onRetry={() => {
                  void lists.refetch();
                  void member.refetch();
                }}
              />
            </div>
          ) : term && tree && matches.length === 0 ? (
            <div className="flex flex-col items-center gap-2.5 px-5 py-9 text-center">
              <div className="text-base font-bold">No collection called “{query.trim()}”</div>
              <div className="text-muted text-sm">Make it now and the book goes straight in.</div>
              <button
                type="button"
                className="lb-btn lb-btn--soft mt-1.5 h-12 pr-5.5 pl-4 text-[0.9375rem] font-bold"
                onClick={() => void createFromSearch()}
              >
                <Plus size={18} aria-hidden />
                Create “{query.trim()}”
              </button>
              {createError && <ErrorRow>{createError}</ErrorRow>}
            </div>
          ) : tree && tree.roots.length === 0 ? (
            <p className="text-muted m-0 px-5 py-9 text-center text-sm">
              You have no collections yet. Make the first one below.
            </p>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-0.5 p-0" aria-label="Collections">
              {term && tree
                ? matches.map((node) => (
                    <PickerRow
                      key={node.id}
                      node={node}
                      checked={ids.has(node.id)}
                      parents={parentNames(tree, node.id)}
                      onToggle={toggle}
                    />
                  ))
                : rows.map(({ node, depth }) => (
                    <PickerRow
                      key={node.id}
                      node={node}
                      depth={depth}
                      checked={ids.has(node.id)}
                      expanded={open.has(node.id)}
                      onExpand={() => toggleOpen(node.id)}
                      onToggle={toggle}
                    />
                  ))}
            </ul>
          )}
        </div>
        <div className="border-line flex flex-col gap-1.5 border-t pt-2">
          <button
            type="button"
            className="text-primary-ink flex h-11 cursor-pointer items-center gap-2 self-start border-0 bg-transparent text-sm font-bold"
            onClick={() => setCreating(true)}
          >
            <Plus size={18} aria-hidden />
            New collection
          </button>
          <button
            type="button"
            className="lb-btn lb-btn--primary h-12"
            onClick={() => modal.current?.close()}
          >
            Done
          </button>
        </div>
      </Modal>
      {creating && (
        <NameDialog
          title="New collection"
          subtitle="The book goes straight in."
          submitLabel="Create"
          busyLabel="Creating"
          onSubmit={async (name) => {
            const created = await create(name, null);
            await toggle(created.id);
          }}
          onClose={() => setCreating(false)}
        />
      )}
    </>
  );
};
