"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b5522a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffcf6] dark:focus-visible:ring-[#e7a36f] dark:focus-visible:ring-offset-[#1d1b17]";

export type DeleteDialogProps = {
  itemName?: string;
};

/** Confirm a removal, then undo it. */
export function DeleteDialog({ itemName = "Cedar report" }: DeleteDialogProps) {
  const titleId = useId();
  const bodyId = useId();
  const undoRef = useRef<HTMLButtonElement>(null);
  const removeRef = useRef<HTMLButtonElement>(null);
  const didMount = useRef(false);
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    if (removed) {
      undoRef.current?.focus();
    } else {
      removeRef.current?.focus();
    }
  }, [removed]);

  return (
    <section className={shell} role="alertdialog" aria-labelledby={titleId} aria-describedby={bodyId}>
      <div className="flex items-start gap-3">
        <span className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-[#e4dcd0] dark:border-[#3c3730]">
          <Image
            src="/icons/delete-dialog.jpg"
            alt=""
            width={40}
            height={40}
            sizes="40px"
            className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
          />
        </span>
        <div className="min-w-0 flex-1">
          <h3 id={titleId} className="text-sm font-medium tracking-tight">
            {removed ? "Removed" : "Delete dialog"}
          </h3>
          <p id={bodyId} className="mt-1.5 text-sm">
            {removed
              ? `${itemName} is gone from this preview.`
              : `Remove ${itemName}? The file stays in the archive for 30 days.`}
          </p>
        </div>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        {removed ? (
          <button
            ref={undoRef}
            type="button"
            onClick={() => setRemoved(false)}
            className={`rounded-full border border-[#e4dcd0] px-3 py-1.5 text-xs font-medium transition hover:bg-[#efeae0] active:scale-95 dark:border-[#34302a] dark:hover:bg-[#2a2723] ${focusRing}`}
          >
            Undo
          </button>
        ) : (
          <>
            <button
              type="button"
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition hover:bg-[#efeae0] active:scale-95 dark:hover:bg-[#2a2723] ${quiet} ${focusRing}`}
              onClick={() => setRemoved(false)}
            >
              Keep it
            </button>
            <button
              ref={removeRef}
              type="button"
              onClick={() => setRemoved(true)}
              className={`rounded-full bg-[#9d2c2c] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#822323] active:scale-95 dark:bg-[#f0b0aa] dark:text-[#2a1212] dark:hover:bg-[#f5c2bd] ${focusRing}`}
            >
              Remove
            </button>
          </>
        )}
      </div>
    </section>
  );
}
