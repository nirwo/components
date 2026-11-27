"use client";

import { useId, useState } from "react";

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type DeleteDialogProps = {
  itemName?: string;
};

/** Confirm a removal, then undo it. */
export function DeleteDialog({ itemName = "Cedar report" }: DeleteDialogProps) {
  const titleId = useId();
  const [removed, setRemoved] = useState(false);

  return (
    <section className={shell} role="alertdialog" aria-labelledby={titleId}>
      <h3 id={titleId} className="text-sm font-medium tracking-tight">
        {removed ? "Removed" : "Delete dialog"}
      </h3>
      <p className="mt-2 text-sm">
        {removed
          ? `${itemName} is gone from this preview.`
          : `Remove ${itemName}? The file stays in the archive for 30 days.`}
      </p>
      <div className="mt-4 flex justify-end gap-2">
        {removed ? (
          <button
            type="button"
            onClick={() => setRemoved(false)}
            className="rounded-full border border-[#e4dcd0] px-3 py-1.5 text-xs font-medium dark:border-[#34302a]"
          >
            Undo
          </button>
        ) : (
          <>
            <button
              type="button"
              className={`rounded-full px-3 py-1.5 text-xs font-medium ${quiet}`}
              onClick={() => setRemoved(false)}
            >
              Keep it
            </button>
            <button
              type="button"
              onClick={() => setRemoved(true)}
              className="rounded-full bg-[#9d2c2c] px-3 py-1.5 text-xs font-medium text-white dark:bg-[#f0b0aa] dark:text-[#2a1212]"
            >
              Remove
            </button>
          </>
        )}
      </div>
    </section>
  );
}
