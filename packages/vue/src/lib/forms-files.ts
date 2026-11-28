const BYTES_PER_UNIT = 1024;
const SIZE_UNITS = ["bytes", "KB", "MB", "GB"];

/** A file size in the largest unit that keeps it readable, e.g. "4.2 MB". */
export function formatSize(bytes: number): string {
  const power = bytes > 0 ? Math.floor(Math.log(bytes) / Math.log(BYTES_PER_UNIT)) : 0;
  const unitIndex = Math.min(SIZE_UNITS.length - 1, power);
  const amount = bytes / BYTES_PER_UNIT ** unitIndex;
  return `${unitIndex === 0 ? amount : amount.toFixed(1)} ${SIZE_UNITS[unitIndex]}`;
}

/** Mirrors the browser's `accept` matching, which the picker enforces but a drop does not. */
export function isAccepted(file: File, accept?: string): boolean {
  if (!accept) return true;
  const fileName = file.name.toLowerCase();
  return accept.split(",").some((raw) => {
    const rule = raw.trim().toLowerCase();
    if (rule.startsWith(".")) return fileName.endsWith(rule);
    if (rule.endsWith("/*")) return file.type.startsWith(rule.slice(0, -1));
    return file.type === rule;
  });
}

/** Puts dropped files into the real input so a surrounding form submits them. */
export function syncInput(input: HTMLInputElement | null, files: File[]) {
  if (!input || typeof DataTransfer === "undefined") return;
  const transfer = new DataTransfer();
  files.forEach((file) => transfer.items.add(file));
  input.files = transfer.files;
}
