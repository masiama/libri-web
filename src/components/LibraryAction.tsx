import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";

import { Check, CircleAlert, Plus } from "#/components/icons";
import { BarSpinner } from "#/components/Loaders";
import { getGetBookByIsbnQueryKey, useAddMyBook, useRemoveMyBook } from "#/generated/api/endpoints";
import type { BookDTO } from "#/generated/api/models";

const SHOW_AFTER_MS = 300;
const MIN_SHOWN_MS = 600;

type Props = { book: BookDTO; owned: boolean };

export const LibraryAction = ({ book, owned }: Props) => {
  const queryClient = useQueryClient();
  const [announcement, setAnnouncement] = useState("");
  const button = useRef<HTMLButtonElement>(null);
  const refocus = useRef(false);
  const spinnerSince = useRef(0);

  useEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    button.current?.focus();
  }, [owned]);

  const keepSpinnerLongEnough = async () => {
    const left = spinnerSince.current + MIN_SHOWN_MS - Date.now();
    if (spinnerSince.current && left > 0) await new Promise((r) => setTimeout(r, left));
  };
  const onSuccess = async (nowOwned: boolean) => {
    await keepSpinnerLongEnough();
    refocus.current = true;
    queryClient.setQueryData(getGetBookByIsbnQueryKey(book.isbn), { book, owned: nowOwned });
    setAnnouncement(nowOwned ? "Added to your library" : "Removed from your library");
  };
  const add = useAddMyBook({
    mutation: { onSuccess: () => onSuccess(true), onError: keepSpinnerLongEnough },
  });
  const remove = useRemoveMyBook({
    mutation: { onSuccess: () => onSuccess(false), onError: keepSpinnerLongEnough },
  });

  const mutation = owned ? remove : add;
  const pending = mutation.isPending;
  const [waited, setWaited] = useState(false);
  const spinning = pending && waited;
  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => {
      spinnerSince.current = Date.now();
      setWaited(true);
    }, SHOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, [pending]);

  const run = () => {
    if (pending) return;
    spinnerSince.current = 0;
    setWaited(false);
    setAnnouncement("");
    if (owned) remove.mutate({ isbn: book.isbn });
    else add.mutate({ code: book.isbn });
  };

  return (
    <>
      {owned ? (
        <div className="bg-frog-soft text-frog-text flex h-13 items-center gap-2 rounded-full pr-1.5 pl-5 font-bold max-md:w-full">
          <Check size={18} strokeWidth={3} aria-hidden />
          <span className="mr-2.5 flex-1 text-left">In your library</span>
          <button
            ref={button}
            type="button"
            aria-disabled={spinning}
            className="lb-btn w-22.5 bg-transparent px-0 text-sm shadow-[inset_0_0_0_1.5px_currentColor] aria-disabled:shadow-none"
            onClick={run}
          >
            {spinning ? <BarSpinner label="Removing" /> : "Remove"}
          </button>
        </div>
      ) : (
        <button
          ref={button}
          type="button"
          aria-disabled={spinning}
          className="lb-btn lb-btn--lg lb-btn--primary min-w-56.5 pr-5.5 pl-4.5 font-bold whitespace-nowrap max-md:w-full"
          onClick={run}
        >
          {spinning ? (
            <BarSpinner label="Adding" />
          ) : (
            <>
              <Plus size={18} strokeWidth={2.6} aria-hidden />
              Add to my library
            </>
          )}
        </button>
      )}
      <output className="lb-sr-only">{announcement}</output>
      {mutation.isError && (
        <div
          role="alert"
          className="bg-danger-soft text-danger-text order-last flex basis-full items-center gap-2 rounded-2xl py-1.5 pr-1.5 pl-3.5 text-sm font-semibold"
        >
          <CircleAlert size={18} className="text-danger shrink-0" aria-hidden />
          <span className="flex-1">
            {owned ? "Couldn’t remove this book." : "Couldn’t add this book."}
          </span>
          <button
            type="button"
            className="lb-btn bg-danger-text text-danger-soft px-3.5 text-sm font-bold"
            onClick={() => {
              button.current?.focus();
              run();
            }}
          >
            Try again
          </button>
        </div>
      )}
    </>
  );
};
