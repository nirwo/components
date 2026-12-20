"use client";

import Image from "next/image";
import { useRef, useState } from "react";

type Decision = "pending" | "accepted" | "declined";

type Request = { id: string; name: string; note: string; decision: Decision };

const seed: Request[] = [
  { id: "leo", name: "Leo Park", note: "Shares the north lane", decision: "pending" },
  { id: "nia", name: "Nia Okonkwo", note: "Asked to follow retention", decision: "pending" },
  { id: "jun", name: "Jun Abe", note: "From the Friday review", decision: "pending" },
];

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b5522a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffcf6] dark:focus-visible:ring-[#e7a36f] dark:focus-visible:ring-offset-[#1d1b17]";

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
}

export type RequestListProps = {
  items?: Request[];
};

/** Accept or decline people waiting to join. */
export function RequestList({ items = seed }: RequestListProps) {
  const [rows, setRows] = useState(items);
  const undoRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const acceptRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  function decide(id: string, decision: Decision) {
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, decision } : row)));
    requestAnimationFrame(() => {
      if (decision === "pending") {
        acceptRefs.current[id]?.focus();
      } else {
        undoRefs.current[id]?.focus();
      }
    });
  }

  return (
    <section className={shell} aria-label="Request list">
      <div className="flex items-center gap-2.5">
        <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
          <Image
            src="/icons/request-list.jpg"
            alt=""
            width={36}
            height={36}
            sizes="36px"
            className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
          />
        </span>
        <h3 className="text-sm font-medium tracking-tight">Request list</h3>
      </div>
      <ul className="mt-3 space-y-3">
        {rows.map((row) => (
          <li key={row.id} className="flex items-center gap-3">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#efeae0] font-serif text-sm dark:bg-[#2a2723]"
              aria-hidden="true"
            >
              {initials(row.name)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{row.name}</span>
              <span className={`block truncate text-xs ${quiet}`}>
                {row.decision === "pending" ? row.note : row.decision === "accepted" ? "Joined the lane" : "Declined"}
              </span>
            </span>
            {row.decision === "pending" ? (
              <span className="flex shrink-0 gap-1">
                <button
                  type="button"
                  onClick={() => decide(row.id, "declined")}
                  className={`rounded-full px-2 py-1 text-xs transition hover:bg-[#efeae0] active:scale-95 dark:hover:bg-[#2a2723] ${quiet} ${focusRing}`}
                >
                  Decline
                </button>
                <button
                  ref={(el) => {
                    acceptRefs.current[row.id] = el;
                  }}
                  type="button"
                  onClick={() => decide(row.id, "accepted")}
                  className={`rounded-full bg-[#1f6a4e] px-2.5 py-1 text-xs font-medium text-white transition hover:bg-[#195740] active:scale-95 dark:bg-[#8fd0b4] dark:text-[#10241c] dark:hover:bg-[#a2dcc2] ${focusRing}`}
                >
                  Accept
                </button>
              </span>
            ) : (
              <button
                ref={(el) => {
                  undoRefs.current[row.id] = el;
                }}
                type="button"
                onClick={() => decide(row.id, "pending")}
                className={`rounded px-1.5 py-0.5 text-xs transition hover:bg-[#efeae0] active:scale-95 dark:hover:bg-[#2a2723] ${quiet} ${focusRing}`}
              >
                Undo
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
