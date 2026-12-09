export type ScanMode = "check" | "add";

const KEY = "libri-scan-mode";

export const readScanMode = (): ScanMode => {
  try {
    return localStorage.getItem(KEY) === "add" ? "add" : "check";
  } catch {
    return "check";
  }
};

export const saveScanMode = (mode: ScanMode) => {
  try {
    localStorage.setItem(KEY, mode);
  } catch {
    return;
  }
};
