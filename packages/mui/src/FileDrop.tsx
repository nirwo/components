// Copied from packages/react/src/FileDrop.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useId, useRef, useState } from "react";
import type { DragEvent } from "react";

import { cx } from "./cx";

const BYTES_PER_UNIT = 1024;
const SIZE_UNITS = ["bytes", "KB", "MB", "GB"];

export type FileDropProps = {
  /** The action, e.g. "Upload the raw recording". */
  label: string;
  /** Limits in plain words, e.g. "MP3 or WAV, up to 500 MB". */
  hint?: string;
  /** Same syntax as the native attribute: ".mp3,audio/*". */
  accept?: string;
  multiple?: boolean;
  onFilesChange?: (files: File[]) => void;
  /** Form field name. */
  name?: string;
  isDisabled?: boolean;
  className?: string;
};

function formatSize(bytes: number): string {
  const unitIndex = Math.min(SIZE_UNITS.length - 1, bytes > 0 ? Math.floor(Math.log(bytes) / Math.log(BYTES_PER_UNIT)) : 0);
  const amount = bytes / BYTES_PER_UNIT ** unitIndex;
  return `${unitIndex === 0 ? amount : amount.toFixed(1)} ${SIZE_UNITS[unitIndex]}`;
}

/** Mirrors the browser's `accept` matching, which the picker enforces but a drop does not. */
function isAccepted(file: File, accept?: string): boolean {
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
function syncInput(input: HTMLInputElement | null, files: File[]) {
  if (!input || typeof DataTransfer === "undefined") return;
  const transfer = new DataTransfer();
  files.forEach((file) => transfer.items.add(file));
  input.files = transfer.files;
}

function UploadIcon() {
  return (
    <svg className="pz-filedrop__icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 16V4m0 0L7 9m5-5l5 5M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
    </svg>
  );
}

/** Choose files by dropping them or by opening the native picker, then see what was chosen. */
export function FileDrop({ label, hint, accept, multiple = false, onFilesChange, name, isDisabled = false, className }: FileDropProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [skippedCount, setSkippedCount] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const take = (incoming: File[], isDropped: boolean) => {
    const accepted = incoming.filter((file) => isAccepted(file, accept));
    const kept = multiple ? accepted : accepted.slice(0, 1);
    setSkippedCount(incoming.length - kept.length);
    if (incoming.length === 0) {
      // The picker was reopened and cancelled, which empties the native input: mirror that.
      setFiles([]);
      onFilesChange?.([]);
      return;
    }
    if (kept.length === 0) return;
    if (isDropped) syncInput(inputRef.current, kept);
    setFiles(kept);
    onFilesChange?.(kept);
  };

  const onDrag = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    if (!isDisabled) setIsDragging(true);
  };

  const onDragLeave = (event: DragEvent<HTMLLabelElement>) => {
    const isStillInside = event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget);
    if (!isStillInside) setIsDragging(false);
  };

  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (!isDisabled) take(Array.from(event.dataTransfer.files), true);
  };

  return (
    <div className={cx("pz-filedrop", className)}>
      <label
        className="pz-filedrop__zone"
        data-dragging={isDragging ? "" : undefined}
        data-disabled={isDisabled ? "" : undefined}
        onDragEnter={onDrag}
        onDragOver={onDrag}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
      >
        <input
          ref={inputRef}
          className="pz-filedrop__input"
          type="file"
          name={name}
          accept={accept}
          multiple={multiple}
          disabled={isDisabled}
          aria-labelledby={`${id}-title`}
          aria-describedby={`${id}-hint`}
          onChange={(event) => take(Array.from(event.target.files ?? []), false)}
        />
        <UploadIcon />
        <span id={`${id}-title`} className="pz-filedrop__title">
          {label}
        </span>
        <span id={`${id}-hint`} className="pz-filedrop__hint">
          {isDragging ? "Let go to add" : `Drop ${multiple ? "files" : "a file"} here, or press to browse.`} {hint}
        </span>
      </label>
      <div role="status">
        {skippedCount > 0 ? (
          <p className="pz-hint" data-error="">
            {skippedCount === 1 ? "1 file was skipped" : `${skippedCount} files were skipped`} because{" "}
            {multiple ? "the type is not accepted." : "the type is not accepted or only one file is allowed."}
          </p>
        ) : null}
        {files.length > 0 ? (
          <ul className="pz-filedrop__files" aria-label="Chosen files">
            {files.map((file) => (
              <li key={`${file.name}-${file.size}-${file.lastModified}`} className="pz-filedrop__file">
                <span className="pz-filedrop__name" dir="auto">
                  {file.name}
                </span>
                <span className="pz-filedrop__size">{formatSize(file.size)}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
