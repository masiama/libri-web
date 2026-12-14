import { useId, useRef, useState, type ReactNode, type SubmitEvent } from "react";

import { errorStatus } from "#/api/mutator";
import { ErrorRow, Footer, GENERIC_ERROR, useDialogRun } from "#/components/DialogParts";
import { Modal, type ModalHandle } from "#/components/Modal";

const MAX_NAME = 100;

type NameDialogProps = {
  title: string;
  subtitle: ReactNode;
  initial?: string;
  submitLabel: string;
  busyLabel: string;
  onSubmit: (name: string) => Promise<unknown>;
  onClose: () => void;
};

export const NameDialog = ({
  title,
  subtitle,
  initial = "",
  submitLabel,
  busyLabel,
  onSubmit,
  onClose,
}: NameDialogProps) => {
  const id = useId();
  const [name, setName] = useState(initial);
  const input = useRef<HTMLInputElement>(null);
  const modal = useRef<ModalHandle>(null);
  const close = () => modal.current?.close();
  const { run, pending, spinning, error, setError } = useDialogRun();

  const submit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = name.trim();
    const fail = (message: string) => {
      setError(message);
      input.current?.focus();
    };
    if (!trimmed) return fail("Type a name.");
    if (trimmed.length > MAX_NAME) return fail(`A name can have up to ${MAX_NAME} characters.`);
    void run(
      close,
      () => onSubmit(trimmed),
      (err) =>
        errorStatus(err) === 409
          ? `A collection called “${trimmed}” already exists here.`
          : GENERIC_ERROR,
    ).then((saved) => {
      if (!saved) input.current?.focus();
    });
  };

  return (
    <Modal
      ref={modal}
      title={title}
      subtitle={subtitle}
      onClose={onClose}
      locked={pending}
      initialFocus={input}
    >
      <form noValidate className="flex flex-col gap-4" onSubmit={submit}>
        <div className="lb-field">
          <label htmlFor={`${id}-name`} className="lb-field__label">
            Name
          </label>
          <input
            id={`${id}-name`}
            ref={input}
            name="name"
            autoComplete="off"
            placeholder="e.g. 3rd shelf…"
            value={name}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className="lb-input aria-invalid:border-danger"
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
          />
          {error && <ErrorRow id={`${id}-error`}>{error}</ErrorRow>}
        </div>
        <Footer
          label={submitLabel}
          busyLabel={busyLabel}
          pending={pending}
          spinning={spinning}
          onCancel={close}
        />
      </form>
    </Modal>
  );
};
