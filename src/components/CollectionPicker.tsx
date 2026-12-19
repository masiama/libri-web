import { useQueries, useQueryClient } from "@tanstack/react-query";
import { useMemo, useRef, useState } from "react";

import { errorStatus } from "#/api/mutator";
import { ErrorRow, Footer, GENERIC_ERROR, useDialogRun } from "#/components/DialogParts";
import { CircleAlert, Plus } from "#/components/icons";
import { BarSpinner } from "#/components/Loaders";
import { LoadFailed } from "#/components/LoadFailed";
import { Modal, type ModalHandle } from "#/components/Modal";
import { NameDialog } from "#/components/NameDialog";
import { PickerRow } from "#/components/PickerRow";
import { SearchBox } from "#/components/search/states";
import {
  getListMyBookCollectionsQueryKey,
  getListMyBookCollectionsQueryOptions,
  useAddMyCollectionBooks,
  useListMyCollections,
  useRemoveMyCollectionBook,
} from "#/generated/api/endpoints";
import { buildTree, pathOf, type CollectionNode, type CollectionTree } from "#/lib/collections";
import { plural } from "#/lib/plural";
import { showToast } from "#/lib/toast";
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

type PickerBook = { isbn: string; title: string };
type CollectionPickerProps = { books: readonly PickerBook[]; bulk?: boolean; onClose: () => void };

export const CollectionPicker = ({ books, bulk = false, onClose }: CollectionPickerProps) => {
  const queryClient = useQueryClient();
  const lists = useListMyCollections({ query: { retry: 2 } });
  const members = useQueries({
    queries: books.map((b) =>
      getListMyBookCollectionsQueryOptions(b.isbn, { query: { retry: 2 } }),
    ),
  });
  const add = useAddMyCollectionBooks();
  const remove = useRemoveMyCollectionBook();
  const { create, refresh } = useCollectionMutations();
  const modal = useRef<ModalHandle>(null);
  const search = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [opened, setOpened] = useState<Set<number> | null>(null);
  const [staged, setStaged] = useState<ReadonlyMap<number, boolean>>(new Map());
  const { run, pending, spinning, error } = useDialogRun();
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const tree = useMemo(() => lists.data && buildTree(lists.data), [lists.data]);
  const counts = new Map<number, number>();
  for (const m of members) for (const id of m.data ?? []) counts.set(id, (counts.get(id) ?? 0) + 1);
  const initiallyOpen = new Set(
    tree &&
      [...counts.keys()].flatMap((id) =>
        pathOf(tree, id)
          .slice(0, -1)
          .map((n) => n.id),
      ),
  );
  const open = opened ?? initiallyOpen;
  const term = query.trim().toLowerCase();

  const setMember = async (id: number, adding: boolean) => {
    if (adding) await add.mutateAsync({ id, data: { isbns: books.map((b) => b.isbn) } });
    else await remove.mutateAsync({ id, params: { isbn: books[0].isbn } });
    for (const { isbn } of books)
      queryClient.setQueryData<number[]>(getListMyBookCollectionsQueryKey(isbn), (old = []) =>
        adding ? [...new Set([...old, id])].sort((a, b) => a - b) : old.filter((x) => x !== id),
      );
    void refresh();
  };

  const isFull = (id: number) => (counts.get(id) ?? 0) === books.length;
  const checkedNow = (id: number) => staged.get(id) ?? isFull(id);

  const toggle = (id: number) => {
    if (bulk && isFull(id)) return;
    const next = new Map(staged);
    if (!checkedNow(id) === isFull(id)) next.delete(id);
    else next.set(id, !checkedNow(id));
    setStaged(next);
  };

  const save = async () => {
    const entries = [...staged];
    const results = await Promise.allSettled(entries.map(([id, adding]) => setMember(id, adding)));
    const failedEntries = entries.filter((_, i) => results[i].status === "rejected");
    if (failedEntries.length > 0) {
      setStaged(new Map(failedEntries));
      const names = failedEntries.map(([id]) => `“${tree?.byId.get(id)?.name}”`).join(", ");
      throw new Error(`Couldn’t update ${names}.`);
    }
  };

  const stage = (id: number) => setStaged((prev) => new Map(prev).set(id, true));

  const confirm = (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (staged.size === 0) return;
    void run(
      () => {
        if (bulk) {
          const names = [...staged.keys()].map((id) => tree?.byId.get(id)?.name);
          const where =
            names.length === 1
              ? `“${names[0]}”`
              : plural(names.length, "collection", "collections");
          showToast(`Added ${plural(books.length, "book", "books")} to ${where}`);
        }
        modal.current?.close();
      },
      save,
      (err) => (err instanceof Error ? err.message : GENERIC_ERROR),
    );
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
    stage(created.id);
  };

  const isPartial = (id: number) => {
    const n = counts.get(id) ?? 0;
    return n > 0 && n < books.length && !staged.has(id);
  };
  const loading = lists.isPending || members.some((m) => m.isPending);
  const failed = !loading && (!tree || members.some((m) => m.data === undefined));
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
          bulk ? (
            plural(books.length, "book", "books")
          ) : (
            <>
              {books[0].title} ·{" "}
              {counts.size === 0
                ? "in no collection"
                : `in ${plural(counts.size, "collection", "collections")}`}
            </>
          )
        }
        initialFocus={search}
        locked={pending}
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
                  members.forEach((m) => void m.refetch());
                }}
              />
            </div>
          ) : term && tree && matches.length === 0 ? (
            <div className="flex flex-col items-center gap-2.5 px-5 py-9 text-center">
              <div className="text-base font-bold">No collection called “{query.trim()}”</div>
              <div className="text-muted text-sm">Make it now. It will be ticked for you.</div>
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
                      checked={checkedNow(node.id)}
                      partial={isPartial(node.id)}
                      locked={bulk && isFull(node.id)}
                      parents={parentNames(tree, node.id)}
                      onToggle={toggle}
                    />
                  ))
                : rows.map(({ node, depth }) => (
                    <PickerRow
                      key={node.id}
                      node={node}
                      depth={depth}
                      checked={checkedNow(node.id)}
                      partial={isPartial(node.id)}
                      locked={bulk && isFull(node.id)}
                      expanded={open.has(node.id)}
                      onExpand={() => toggleOpen(node.id)}
                      onToggle={toggle}
                    />
                  ))}
            </ul>
          )}
        </div>
        <form
          noValidate
          className="border-line flex flex-col gap-1.5 border-t pt-2"
          onSubmit={confirm}
        >
          <button
            type="button"
            className="text-primary-ink flex h-11 cursor-pointer items-center gap-2 self-start border-0 bg-transparent text-sm font-bold"
            onClick={() => setCreating(true)}
          >
            <Plus size={18} aria-hidden />
            New collection
          </button>
          {error && (
            <div role="alert" className={PICKER_ERROR_CLASS}>
              <CircleAlert size={18} className="text-danger shrink-0" aria-hidden />
              <span className="min-w-0 flex-1">{error}</span>
            </div>
          )}
          <Footer
            label={bulk ? "Add" : "Save"}
            busyLabel={bulk ? "Adding" : "Saving"}
            pending={pending}
            spinning={spinning}
            idle={staged.size === 0}
            onCancel={() => modal.current?.close()}
          />
        </form>
      </Modal>
      {creating && (
        <NameDialog
          title="New collection"
          subtitle="It will be ticked for you."
          submitLabel="Create"
          busyLabel="Creating"
          onSubmit={async (name) => {
            const created = await create(name, null);
            stage(created.id);
          }}
          onClose={() => setCreating(false)}
        />
      )}
    </>
  );
};
