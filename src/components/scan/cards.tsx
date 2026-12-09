import clsx from "clsx";

import { ConfusedDino } from "#/components/Dino";
import { CircleAlert } from "#/components/icons";
import { ScanSweep } from "#/components/Loaders";
import { CARD_SHELL } from "#/components/scan/cardShell";
import { ResultCard } from "#/components/scan/ResultCard";
import type { AddState } from "#/components/scan/ResultCard";
import type { OwnedBookDTO } from "#/generated/api/models";
import { formatIsbn } from "#/lib/isbn";

type LookupCardProps = {
  code: string;
  looking: boolean;
  result?: OwnedBookDTO;
  already: boolean;
  milestone?: number;
  add: AddState;
  onOpen: () => void;
};

const CARD_BOX = "rounded-[20px] p-3.5 md:rounded-3xl md:p-4";

export const NotInCatalogue = ({ code }: { code: string }) => (
  <div className={clsx("bg-primary-soft flex items-start gap-4 p-5 text-white", CARD_SHELL)}>
    <ConfusedDino size={56} question={false} className="shrink-0" />
    <div className="flex min-w-0 flex-1 flex-col gap-2.5">
      <p className="font-display text-primary-ink text-base/[1.3] font-extrabold">
        Not in our catalogue
      </p>
      <p className="text-ink text-[0.9375rem]/normal">
        We don’t have this book yet. Try another, or search by title.
      </p>
      <p className="text-ink mt-1 self-start rounded-full bg-black/26 px-3 py-1.5 font-mono text-sm font-medium">
        {formatIsbn(code)}
      </p>
    </div>
  </div>
);

const ALERT_TEXT = "text-danger-text/90 text-[0.8125rem] md:text-sm";

const AlertCard = ({ title, children }: React.PropsWithChildren<{ title: string }>) => (
  <div className={clsx("bg-danger-soft flex items-start gap-3", CARD_BOX)}>
    <CircleAlert
      strokeWidth={2.4}
      aria-hidden
      className="text-danger mt-px size-5.5 shrink-0 md:size-6"
    />
    <div className="min-w-0 flex-1">
      <p className="text-danger-text text-[0.9375rem] font-bold md:text-base">{title}</p>
      {children}
    </div>
  </div>
);

type SuggestFixProps = {
  fix: string;
  onUse: () => void;
  className: string;
};

export const SuggestFix = ({ fix, onUse, className }: SuggestFixProps) => (
  <div className={clsx("flex items-center gap-2.5 bg-black/28 py-2 pr-2 pl-3.5", className)}>
    <div className="min-w-0 flex-1">
      <p className="text-[0.8125rem] opacity-85">Did you mean</p>
      <p className="mt-px font-mono text-[0.9375rem] font-medium tracking-[0.04em] whitespace-nowrap text-white">
        {formatIsbn(fix)}
      </p>
    </div>
    <button
      type="button"
      aria-label={`Use ${formatIsbn(fix)}`}
      className="text-on-frog h-11 shrink-0 rounded-full bg-(--laser) px-4 text-[0.9375rem] font-bold"
      onClick={onUse}
    >
      Use this
    </button>
  </div>
);

export const Unreadable = ({ fix, onUse }: { fix: string; onUse: () => void }) => (
  <AlertCard title="We can’t read this barcode">
    <p className={clsx(ALERT_TEXT, "mt-0.5 leading-[1.45]")}>
      It isn’t a valid book or store code. Try the barcode on the back cover.
    </p>
    <SuggestFix fix={fix} onUse={onUse} className="mt-3 rounded-[14px] text-(--scan-danger-ink)" />
  </AlertCard>
);

export const LookupFailed = ({ onRetry }: { onRetry: () => void }) => (
  <AlertCard title="We couldn’t look this up">
    <p className={clsx(ALERT_TEXT, "mt-0.5 leading-[1.45]")}>
      Check your connection, then try again.
    </p>
    <button
      type="button"
      className="lb-btn lb-btn--soft mt-2.5 min-h-(--tap) px-5"
      onClick={onRetry}
    >
      Try again
    </button>
  </AlertCard>
);

export const LookupCard = ({
  code,
  looking,
  result,
  already,
  milestone,
  add,
  onOpen,
}: LookupCardProps) => {
  if (looking) {
    return (
      <div className={clsx("flex flex-col gap-2.5 bg-(--scan-panel) p-4", CARD_SHELL)}>
        <p className="flex justify-between gap-2 text-[0.9375rem]">
          <span className="font-semibold">Looking it up…</span>
          <span className="text-muted font-mono">{formatIsbn(code)}</span>
        </p>
        <ScanSweep label="Looking it up" />
      </div>
    );
  }

  return result ? (
    <ResultCard
      book={result.book}
      owned={result.owned}
      already={already}
      milestone={milestone}
      add={add}
      onOpen={onOpen}
    />
  ) : null;
};
