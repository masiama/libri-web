import { useRef } from "react";

import { ErrorRow, Footer, GENERIC_ERROR, useDialogRun } from "#/components/DialogParts";
import { Modal, type ModalHandle } from "#/components/Modal";
import type { CollectionNode } from "#/lib/collections";
import { plural } from "#/lib/plural";

type DeleteDialogProps = {
  node: CollectionNode;
  inside: number;
  onSubmit: () => Promise<unknown>;
  onClose: () => void;
};

export const DeleteDialog = ({ node, inside, onSubmit, onClose }: DeleteDialogProps) => {
  const { run, pending, spinning, error } = useDialogRun();
  const modal = useRef<ModalHandle>(null);
  const close = () => modal.current?.close();

  return (
    <Modal
      ref={modal}
      title={`Delete “${node.name}”?`}
      subtitle="Can’t be undone"
      onClose={onClose}
      locked={pending}
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          void run(close, onSubmit, () => GENERIC_ERROR);
        }}
      >
        <p className="m-0 text-[0.9375rem] leading-normal">
          {inside > 0 && (
            <>
              This also deletes <strong>{plural(inside, "collection", "collections")}</strong>{" "}
              inside it.{" "}
            </>
          )}
          {node.totalCount > 0 ? (
            <>
              Your <strong>{plural(node.totalCount, "book", "books")}</strong> stay in your library.
            </>
          ) : (
            "Your library isn’t affected."
          )}
        </p>
        {error && <ErrorRow>{error}</ErrorRow>}
        <Footer
          label="Delete"
          busyLabel="Deleting"
          pending={pending}
          spinning={spinning}
          danger
          onCancel={close}
        />
      </form>
    </Modal>
  );
};
