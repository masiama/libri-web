import { useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute, useLocation } from "@tanstack/react-router";
import { Scanner, useDevices } from "@yudiel/react-qr-scanner";
import clsx from "clsx";
import { useEffect, useRef, useState } from "react";

import { isNotFound } from "#/api/mutator";
import { Camera, CameraOff, ChevronDown, Plus, Search, SwitchCamera } from "#/components/icons";
import { CameraNotice, NOTICE_TEXT } from "#/components/scan/CameraNotice";
import { LookupCard, LookupFailed, NotInCatalogue, Unreadable } from "#/components/scan/cards";
import { ManualField } from "#/components/scan/ManualField";
import { ModeSwitch } from "#/components/scan/ModeSwitch";
import { restoreScanSession, saveScanSession } from "#/components/scan/session";
import { SessionList } from "#/components/scan/SessionList";
import type { ScannedBook } from "#/components/scan/SessionList";
import { useScanLibrary } from "#/components/scan/useScanLibrary";
import { getGetBookByIsbnQueryOptions, useGetBookByIsbn } from "#/generated/api/endpoints";
import type { OwnedBookDTO } from "#/generated/api/models";
import { useBackClick } from "#/lib/back";
import { suggestIsbnFix } from "#/lib/ean13";
import { readScanMode, saveScanMode } from "#/lib/scanMode";
import type { ScanMode } from "#/lib/scanMode";
import { scanView, withBook } from "#/lib/scanState";

const DoneLink = () => {
  const onBack = useBackClick();

  return (
    <Link
      to="/"
      search={{ page: 1, q: "", sort: "newest" }}
      className="lb-btn font-display text-primary-ink bg-primary-soft ml-auto h-11 min-h-0 px-4.5 text-[0.8125rem] font-semibold md:text-sm"
      onClick={onBack}
    >
      Done
    </Link>
  );
};

type CamState = "ask" | "on" | "blocked";

const MODE_HINTS = [
  { Icon: Search, label: "Check", text: "shows if a book is in your library." },
  { Icon: Plus, label: "Add", text: "puts every scanned book in your library." },
];

const CARD = "absolute inset-x-3 bottom-3 md:right-auto md:bottom-6 md:left-6 md:w-110";

const retryLookup = (count: number, err: unknown) => !isNotFound(err) && count < 1;

const Scan = () => {
  const [mode, setMode] = useState(readScanMode);
  const changeMode = (next: ScanMode) => {
    setMode(next);
    saveScanMode(next);
  };
  const [scan, setScan] = useState<{ id: number; code: string; typed: boolean; mode: ScanMode }>();
  const historyKey = useLocation({ select: (l) => l.state.__TSR_key });
  const [restored] = useState(() => restoreScanSession(historyKey));
  const scanAdd = useScanLibrary(restored?.phases);
  const saveSession = () => saveScanSession({ historyKey, rows, phases: scanAdd.phases });
  const refocus = useRef(false);
  const takeFocus = (el: HTMLElement | null) => {
    if (!el || !refocus.current) return;
    refocus.current = false;
    el.focus();
  };
  const queryClient = useQueryClient();
  const lastScanId = useRef(0);
  const scanCode = (code: string, typed = false) => {
    const id = ++lastScanId.current;
    refocus.current = false;
    setScan({ id, code, typed, mode });
    if (suggestIsbnFix(code)) return Promise.resolve(false);
    return queryClient.query({ ...getGetBookByIsbnQueryOptions(code), retry: retryLookup }).then(
      (found) => {
        if (mode === "add" && !found.owned) void scanAdd.add(found.book, code, id);
        return true;
      },
      () => false,
    );
  };
  const code = scan?.code;
  const fix = code ? suggestIsbnFix(code) : null;
  const lookup = useGetBookByIsbn(code ?? "", {
    query: { enabled: !!code && !fix, retry: retryLookup },
  });
  const [rows, setRows] = useState<ScannedBook[]>(restored?.rows ?? []);
  const [snapshot, setSnapshot] = useState<{ id: number; data: OwnedBookDTO }>();
  if (scan && lookup.data) {
    const { book, owned } = lookup.data;
    if (snapshot?.id !== scan.id) setSnapshot({ id: scan.id, data: lookup.data });
    const next = withBook(rows, { book, owned });
    if (next !== rows) setRows(next);
  }
  const phase = scan && scanAdd.cardPhaseOf(scan.id);
  const result = snapshot?.id === scan?.id ? snapshot?.data : undefined;
  const notFound = isNotFound(lookup.error);
  const cardFix = scan?.typed ? null : fix;
  const { looking, failed, added, reticle } = scanView({
    mode: scan?.mode,
    result,
    phase,
    loading: lookup.isLoading,
    retrying: lookup.isFetching && lookup.isError,
    notFound,
    lookupFailed: lookup.isError && !notFound,
    cardFix: !!cardFix,
  });

  const [camera, setCamera] = useState<CamState | undefined>(() =>
    navigator.permissions ? undefined : "ask",
  );
  const [deviceId, setDeviceId] = useState("");
  const cameras = useDevices().filter((d) => d.deviceId);
  const live = camera === "on";
  const cameraOptions = cameras.map((c, i) => (
    <option key={c.deviceId} value={c.deviceId}>
      {c.label || `Camera ${i + 1}`}
    </option>
  ));
  const block = () => {
    setCamera("blocked");
    document.getElementById("manual-code")?.focus();
  };

  useEffect(() => {
    navigator.permissions
      ?.query({ name: "camera" })
      .then(({ state }) =>
        state === "denied" ? block() : setCamera(state === "granted" ? "on" : "ask"),
      )
      .catch(() => setCamera("ask"));
  }, []);

  return (
    <main className="lb-scan flex flex-col lg:h-dvh">
      <header className="flex h-15 shrink-0 items-center gap-3 border-b border-(--scan-row) px-4 md:h-18 md:px-7 xl:h-19 xl:px-10">
        <h1 className="sr-only">Scan books</h1>
        <ModeSwitch mode={mode} onChange={changeMode} />
        <DoneLink />
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-3 pt-3 md:gap-5 md:px-7 md:pt-5 md:pb-7 lg:flex-row xl:gap-8 xl:px-10 xl:py-8">
        <div className="lb-camera mx-4 h-87.5 shrink-0 md:mx-0 md:h-150 lg:h-auto lg:min-w-0 lg:flex-1">
          {live && (
            <Scanner
              onScan={(detected) => void (detected[0] && scanCode(detected[0].rawValue))}
              onError={({ kind }) => kind !== "aborted" && block()}
              constraints={deviceId ? { deviceId: { exact: deviceId } } : undefined}
              components={{ finder: false }}
              sound={false}
              styles={{ container: { position: "absolute", inset: 0, aspectRatio: "auto" } }}
            />
          )}
          {live && cameras.length > 1 && (
            <label className="lb-btn lb-btn--icon has-focus-visible:outline-focus absolute top-3 right-3 bg-(--scan-row)/90 has-focus-visible:outline-3 has-focus-visible:outline-offset-2">
              <SwitchCamera aria-hidden strokeWidth={2.2} className="size-5" />
              <select
                aria-label="Switch camera"
                className="absolute inset-0 size-full rounded-full opacity-0"
                value={deviceId || cameras[0].deviceId}
                onChange={(e) => setDeviceId(e.target.value)}
              >
                {cameraOptions}
              </select>
            </label>
          )}
          {camera === "ask" && (
            <CameraNotice icon={Camera} title="Let Libri use your camera" compact>
              <p className={clsx(NOTICE_TEXT, "max-w-90")}>
                It reads barcodes only while this screen is open. Nothing is recorded.
              </p>
              <ul className="mt-0.5 flex w-full max-w-90 flex-col gap-2.5 text-left">
                {MODE_HINTS.map(({ Icon, label, text }) => (
                  <li key={label} className="text-muted flex items-center gap-3 text-sm/[1.35]">
                    <span className="bg-primary-soft text-primary-ink flex size-9 shrink-0 items-center justify-center rounded-xl">
                      <Icon aria-hidden strokeWidth={2.4} className="size-4.5" />
                    </span>
                    <span>
                      <b className="text-ink font-bold">{label}</b> {text}
                    </span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="lb-btn lb-btn--primary mt-1 min-h-13 px-7 font-bold"
                onClick={() => setCamera("on")}
              >
                Allow camera
              </button>
            </CameraNotice>
          )}
          {camera === "blocked" && (
            <CameraNotice icon={CameraOff} title="Camera is blocked" role="alert" danger>
              <p className={clsx(NOTICE_TEXT, "max-w-100")}>
                Allow it in your browser’s site settings, then reload.{" "}
                <span className="lg:hidden">Or type the ISBN below.</span>
                <span className="hidden lg:inline">Or use the ISBN box.</span> A USB or Bluetooth
                scanner works in that box too.
              </p>
            </CameraNotice>
          )}
          {live && (
            <div
              aria-hidden
              className="lb-reticle"
              data-state={reticle}
              data-card={
                cardFix ? "fix" : scan && scanAdd.milestoneOf(scan.id) ? "milestone" : undefined
              }
            >
              <span className="lb-reticle__corner" />
              <span className="lb-reticle__corner" />
              <span className="lb-reticle__corner" />
              <span className="lb-reticle__corner" />
              {!reticle && <span className="lb-reticle__laser" />}
            </div>
          )}
          <p className="text-muted absolute top-6 right-16 left-4 text-center text-[0.8125rem] md:inset-x-14 md:top-5.5 md:text-[0.9375rem]">
            {live && !reticle && "Hold the back cover inside the frame"}
          </p>
          <output className={CARD}>
            {code &&
              !fix &&
              !failed &&
              (notFound ? (
                <NotInCatalogue code={code} cardRef={takeFocus} />
              ) : (
                <LookupCard
                  key={scan.id}
                  code={code}
                  looking={looking}
                  result={result}
                  already={scan.mode === "add"}
                  onOpen={saveSession}
                  add={{
                    added,
                    adding: phase === "adding",
                    failed: phase === "failed",
                    wantsFocus: () => refocus.current,
                    onFocused: () => {
                      refocus.current = false;
                    },
                    onAdd: () => {
                      refocus.current = true;
                      if (result) void scanAdd.add(result.book, scan.code, scan.id);
                    },
                  }}
                  milestone={scanAdd.milestoneOf(scan.id)}
                />
              ))}
          </output>
          <div role="alert" className={CARD}>
            {cardFix ? (
              <Unreadable
                fix={cardFix}
                onUse={() => {
                  void scanCode(cardFix);
                  refocus.current = true;
                }}
              />
            ) : (
              failed && (
                <LookupFailed
                  retryRef={takeFocus}
                  onRetry={() => {
                    refocus.current = true;
                    void lookup.refetch();
                  }}
                />
              )
            )}
          </div>
        </div>
        <aside className="flex flex-1 flex-col gap-3 md:gap-4 lg:min-h-0 lg:w-95 lg:flex-none xl:w-110 xl:gap-5">
          <div className="flex flex-col gap-2.5 max-md:mx-4 md:rounded-3xl md:bg-(--scan-list) md:p-4.5">
            {cameras.length > 1 && (
              <div className="lb-field max-xl:hidden">
                <label htmlFor="camera-select" className="lb-field__label">
                  Camera
                </label>
                <div className="relative">
                  <select
                    id="camera-select"
                    className="lb-input h-12 appearance-none rounded-[14px] bg-(--scan-panel) pr-11 pl-3.5 text-[0.9375rem]"
                    value={deviceId || cameras[0].deviceId}
                    onChange={(e) => setDeviceId(e.target.value)}
                  >
                    {cameraOptions}
                  </select>
                  <ChevronDown
                    size={16}
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2"
                  />
                </div>
              </div>
            )}
            <ManualField
              looking={!!scan?.typed && looking}
              onFind={(found) => {
                if (found === code && lookup.isError) void lookup.refetch();
                return scanCode(found, true);
              }}
            />
          </div>
          <SessionList
            rows={rows}
            mode={mode}
            phaseOf={scanAdd.phaseOf}
            onAdd={(row) => void scanAdd.add(row.book, row.book.isbn)}
            onUndo={(row) => void scanAdd.undo(row.book)}
            onOpen={saveSession}
          />
        </aside>
      </div>
    </main>
  );
};

export const Route = createFileRoute("/_authed/scan")({ component: Scan });
