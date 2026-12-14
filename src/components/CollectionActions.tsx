import { useNavigate } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react/types";
import { useRef, useState } from "react";

import { DeleteDialog } from "#/components/DeleteDialog";
import { Ellipsis, FolderInput, Pencil, Plus, Trash2 } from "#/components/icons";
import { MoveDialog } from "#/components/MoveDialog";
import { NameDialog } from "#/components/NameDialog";
import { Popup } from "#/components/Popup";
import {
  COLLECTION_SEARCH,
  descendantIds,
  pathOf,
  type CollectionNode,
  type CollectionTree,
} from "#/lib/collections";
import { useCollectionMutations } from "#/lib/useCollectionMutations";

type Kind = "create" | "rename" | "move" | "delete";

const ITEMS: { kind: Kind; label: string; Icon: LucideIcon }[] = [
  { kind: "create", label: "New collection inside", Icon: Plus },
  { kind: "rename", label: "Rename", Icon: Pencil },
  { kind: "move", label: "Move to…", Icon: FolderInput },
  { kind: "delete", label: "Delete", Icon: Trash2 },
];

type CollectionActionsProps = { node: CollectionNode; tree: CollectionTree };

export const CollectionActions = ({ node, tree }: CollectionActionsProps) => {
  const [dialog, setDialog] = useState<{ kind: Kind; node: CollectionNode; inside: number } | null>(
    null,
  );
  const navigate = useNavigate();
  const mutations = useCollectionMutations();
  const trigger = useRef<HTMLButtonElement>(null);
  const onClose = () => {
    setDialog(null);
    trigger.current?.focus();
  };

  return (
    <>
      <Popup
        label="Collection actions"
        buttonRef={trigger}
        buttonLabel="Collection actions"
        buttonClassName="bg-surface text-ink grid size-(--tap) cursor-pointer place-items-center rounded-full border-0 shadow-[inset_0_0_0_1.5px_var(--field-line)]"
        buttonContent={<Ellipsis size={20} aria-hidden />}
        menuClassName="z-20 top-[calc(100%+8px)] w-60 rounded-[20px] border-0 p-2 shadow-md"
      >
        {({ wide, close }) => (
          <>
            {!wide && (
              <h2 className="font-display m-0 px-1 pt-2.5 pb-2 text-base font-semibold">
                Collection actions
              </h2>
            )}
            {ITEMS.map(({ kind, label, Icon }) => (
              <button
                key={kind}
                type="button"
                role={wide ? "menuitem" : undefined}
                tabIndex={wide ? -1 : undefined}
                className={`lb-menu__item my-px flex items-center gap-3 rounded-[14px] px-4 md:min-h-11 ${kind === "delete" ? "text-danger" : ""}`}
                onClick={() => {
                  close();
                  setDialog({ kind, node, inside: descendantIds(tree, node.id).length });
                }}
              >
                <Icon size={18} />
                {label}
              </button>
            ))}
          </>
        )}
      </Popup>
      {dialog?.kind === "create" && (
        <NameDialog
          title="New collection"
          subtitle={`Inside ${pathOf(tree, dialog.node.id)
            .map((n) => n.name)
            .join(" › ")}`}
          submitLabel="Create"
          busyLabel="Creating"
          onSubmit={(name) => mutations.create(name, dialog.node.id)}
          onClose={onClose}
        />
      )}
      {dialog?.kind === "rename" && (
        <NameDialog
          title="Rename collection"
          subtitle={dialog.node.name}
          initial={dialog.node.name}
          submitLabel="Save"
          busyLabel="Saving"
          onSubmit={(name) => mutations.rename(dialog.node.id, name)}
          onClose={onClose}
        />
      )}
      {dialog?.kind === "move" && (
        <MoveDialog
          node={dialog.node}
          tree={tree}
          onSubmit={(parentId) => mutations.move(dialog.node.id, parentId)}
          onClose={onClose}
        />
      )}
      {dialog?.kind === "delete" && (
        <DeleteDialog
          node={dialog.node}
          inside={dialog.inside}
          onSubmit={async () => {
            await mutations.remove(dialog.node.id);
            await navigate(
              dialog.node.parentId === null
                ? { to: "/collections" }
                : {
                    to: "/collections/$id",
                    params: { id: String(dialog.node.parentId) },
                    search: COLLECTION_SEARCH,
                  },
            );
            void mutations.refresh();
          }}
          onClose={onClose}
        />
      )}
    </>
  );
};
