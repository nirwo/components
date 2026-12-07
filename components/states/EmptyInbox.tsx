"use client";

import { useEffect, useId, useRef, useState } from "react";

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b5522a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffcf6] dark:focus-visible:ring-[#e7a36f] dark:focus-visible:ring-offset-[#1d1b17]";

export type EmptyInboxProps = {
  title?: string;
};

/** A quiet inbox with room to write. */
export function EmptyInbox({ title = "Empty inbox" }: EmptyInboxProps) {
  const fieldId = useId();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const didMount = useRef(false);
  const [writing, setWriting] = useState(false);
  const [sent, setSent] = useState(false);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    if (sent) {
      statusRef.current?.focus();
    } else if (writing) {
      textareaRef.current?.focus();
    } else {
      triggerRef.current?.focus();
    }
  }, [writing, sent]);

  return (
    <section className={shell} aria-label={title}>
      <div className="flex flex-col items-center px-2 py-3 text-center">
        <svg viewBox="0 0 80 56" className="h-14 w-20" aria-hidden="true">
          <path
            d="M6 16 h68 v30 h-68 z"
            fill="none"
            strokeWidth="1.7"
            className="stroke-[#1d1a16] dark:stroke-[#f4efe6]"
          />
          <path
            d="M6 16 l34 22 l34 -22"
            fill="none"
            strokeWidth="1.7"
            className="stroke-[#b5522a] dark:stroke-[#e7a36f]"
          />
          <path d="M6 46 l22 -16 M74 46 l-22 -16" fill="none" strokeWidth="1.4" className="stroke-[#1d1a16] dark:stroke-[#f4efe6]" />
        </svg>
        <h3 className="mt-3 text-sm font-medium">{title}</h3>
        <p className={`mt-1 max-w-xs text-sm ${quiet}`}>Nothing is waiting. The lane is clear for a new note.</p>
      </div>
      {sent ? (
        <p ref={statusRef} tabIndex={-1} role="status" className="mt-2 text-center text-sm text-[#1f6a4e] focus:outline-none dark:text-[#8fd0b4]">
          The note is filed locally.
        </p>
      ) : writing ? (
        <form
          className="mt-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!draft.trim()) return;
            setSent(true);
          }}
        >
          <label htmlFor={fieldId} className="sr-only">
            Note
          </label>
          <textarea
            ref={textareaRef}
            id={fieldId}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            rows={3}
            placeholder="Write a short note"
            className="w-full resize-none rounded-xl border border-[#e4dcd0] bg-[#fff] px-3 py-2 text-sm transition focus-visible:border-[#b5522a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b5522a]/25 dark:border-[#34302a] dark:bg-[#141311] dark:focus-visible:border-[#e7a36f] dark:focus-visible:ring-[#e7a36f]/25"
          />
          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setWriting(false)}
              className={`rounded-full px-3 py-1.5 text-xs transition hover:bg-[#efeae0] active:scale-95 dark:hover:bg-[#2a2723] ${quiet} ${focusRing}`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!draft.trim()}
              className={`rounded-full bg-[#8d3e1e] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#773318] active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-[#e7a36f] dark:text-[#1d1a16] dark:hover:bg-[#efb587] ${focusRing}`}
            >
              File note
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-2 text-center">
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setWriting(true)}
            className={`rounded-full bg-[#1d1a16] px-4 py-2 text-sm font-medium text-[#f4efe6] transition hover:bg-[#34302a] active:scale-95 dark:bg-[#f4efe6] dark:text-[#1d1a16] dark:hover:bg-[#e4dcd0] ${focusRing}`}
          >
            Write a note
          </button>
        </div>
      )}
    </section>
  );
}
