import clsx from "clsx";
import { useId, useMemo, useRef, useState, type Ref, type SubmitEvent } from "react";

import { errorStatus } from "#/api/mutator";
import { ErrorRow, Footer, GENERIC_ERROR, useDialogRun } from "#/components/DialogParts";
import { Modal, type ModalHandle } from "#/components/Modal";
import { descendantIds, type CollectionNode, type CollectionTree } from "#/lib/collections";

type PlaceRowProps = {
  value: string;
  label: string;
  depth: number;
  checked: boolean;
  disabled?: boolean;
  note?: string;
  inputRef?: Ref<HTMLInputElement>;
  onSelect: (value: string) => void;
};

const PlaceRow = ({
  value,
  label,
  depth,
  checked,
  disabled,
  note,
  inputRef,
  onSelect,
}: PlaceRowProps) => (
  <label
    style={{ paddingLeft: 12 + depth * 22 }}
    className={clsx(
      "has-checked:bg-primary-soft has-checked:text-primary-ink has-focus-visible:outline-focus flex min-h-11 items-center gap-2.5 rounded-xl pr-3 text-[0.9375rem] font-medium has-checked:font-bold has-focus-visible:outline-3 has-focus-visible:outline-offset-2",
      disabled ? "text-muted" : "cursor-pointer",
    )}
  >
    <input
      type="radio"
      name="place"
      value={value}
      checked={checked}
      disabled={disabled}
      ref={inputRef}
      className="peer sr-only"
      onChange={() => onSelect(value)}
    />
    <span
      aria-hidden="true"
      className="bg-surface peer-checked:after:bg-primary grid size-5.5 shrink-0 place-items-center rounded-full shadow-[inset_0_0_0_2px_var(--field-line)] peer-checked:shadow-[inset_0_0_0_2px_var(--primary)] peer-disabled:opacity-45 after:size-2.5 after:rounded-full"
    />
    <span className="min-w-0 flex-1 wrap-break-word">{label}</span>
    {note && <span className="text-muted text-[0.8125rem] font-medium">{note}</span>}
  </label>
);

type MoveDialogProps = {
  node: CollectionNode;
  tree: CollectionTree;
  onSubmit: (parentId: number | null) => Promise<unknown>;
  onClose: () => void;
};

const flatten = (nodes: CollectionNode[], depth = 0): { node: CollectionNode; depth: number }[] =>
  nodes.flatMap((node) => [{ node, depth }, ...flatten(node.children, depth + 1)]);

export const MoveDialog = ({ node, tree, onSubmit, onClose }: MoveDialogProps) => {
  const [place, setPlace] = useState(node.parentId === null ? "top" : String(node.parentId));
  const selected = useRef<HTMLInputElement>(null);
  const modal = useRef<ModalHandle>(null);
  const close = () => modal.current?.close();
  const { run, pending, spinning, error } = useDialogRun();
  const inside = useMemo(() => new Set(descendantIds(tree, node.id)), [tree, node.id]);
  const rows = useMemo(() => flatten(tree.roots), [tree]);
  const errorId = useId();

  const submit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    void run(
      close,
      () => onSubmit(place === "top" ? null : Number(place)),
      (err) =>
        errorStatus(err) === 409
          ? "A collection with this name already exists there."
          : GENERIC_ERROR,
    );
  };

  return (
    <Modal
      ref={modal}
      title={`Move “${node.name}”`}
      subtitle="Pick the new place"
      onClose={onClose}
      locked={pending}
      initialFocus={selected}
    >
      <form className="flex flex-col gap-4" onSubmit={submit}>
        <fieldset
          aria-describedby={error ? errorId : undefined}
          className="m-0 flex max-h-[min(55dvh,22rem)] min-w-0 flex-col gap-0.5 overflow-auto border-0 p-0"
        >
          <legend className="lb-sr-only">New place</legend>
          <PlaceRow
            value="top"
            label="Top level"
            depth={0}
            checked={place === "top"}
            inputRef={place === "top" ? selected : undefined}
            note={node.parentId === null ? "Now here" : undefined}
            onSelect={setPlace}
          />
          {rows.map(({ node: n, depth }) => {
            const self = n.id === node.id;
            const blocked = self || inside.has(n.id);
            return (
              <PlaceRow
                key={n.id}
                value={String(n.id)}
                label={n.name}
                depth={depth}
                checked={place === String(n.id)}
                inputRef={place === String(n.id) ? selected : undefined}
                disabled={blocked}
                note={
                  self
                    ? "Can’t move into itself"
                    : blocked
                      ? "Inside it"
                      : n.id === node.parentId
                        ? "Now here"
                        : undefined
                }
                onSelect={setPlace}
              />
            );
          })}
        </fieldset>
        {error && <ErrorRow id={errorId}>{error}</ErrorRow>}
        <Footer
          label="Move here"
          busyLabel="Moving"
          pending={pending}
          spinning={spinning}
          onCancel={close}
        />
      </form>
    </Modal>
  );
};
