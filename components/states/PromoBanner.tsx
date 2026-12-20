"use client";

import Image from "next/image";
import { useState } from "react";

const shell =
  "w-full rounded-2xl border border-[#e7cbb8] bg-[#f8efe8] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#4a3428] dark:bg-[#2a211b] dark:text-[#f4efe6]";
const quiet = "text-[#6a5346] dark:text-[#d7c2b2]";

export type PromoBannerProps = {
  eyebrow?: string;
  title?: string;
  body?: string;
};

/** A short offer with a claim action. */
export function PromoBanner({
  eyebrow = "Field note",
  title = "Bring the cedar lane to your team",
  body = "Three seats stay open through June. The linen pin ships with the first publish.",
}: PromoBannerProps) {
  const [claimed, setClaimed] = useState(false);

  return (
    <section className={shell} aria-label="Promo banner">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-[#e7cbb8] dark:border-[#4a3428]">
            <Image
              src="/icons/promo-banner.jpg"
              alt=""
              width={44}
              height={44}
              sizes="44px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <div>
            <p className={`text-[11px] uppercase tracking-[0.16em] ${quiet}`}>{eyebrow}</p>
            <h3 className="mt-1 font-serif text-2xl leading-tight">{title}</h3>
          </div>
        </div>
        <p className="shrink-0 rounded-full bg-[#8d3e1e] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-white dark:bg-[#e7a36f] dark:text-[#1d1a16]">
          New
        </p>
      </div>
      <p className={`mt-2 text-sm leading-relaxed ${quiet}`}>{body}</p>
      <button
        type="button"
        aria-pressed={claimed}
        onClick={() => setClaimed((value) => !value)}
        className="mt-4 rounded-full bg-[#8d3e1e] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#773318] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8d3e1e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f8efe8] dark:bg-[#e7a36f] dark:text-[#1d1a16] dark:hover:bg-[#efb587] dark:focus-visible:ring-[#e7a36f] dark:focus-visible:ring-offset-[#2a211b]"
      >
        {claimed ? "Seat held" : "Claim a seat"}
      </button>
    </section>
  );
}
