"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const beats = [
  "Lisbon opened pricing",
  "Kyoto read the changelog",
  "Accra started a trial",
  "Quito copied a token",
  "Oslo joined a lane",
];

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type VisitorPulseProps = {
  initial?: number;
};

/** Who is here now, and the place that just arrived. */
export function VisitorPulse({ initial = 128 }: VisitorPulseProps) {
  const [count, setCount] = useState(initial);
  const [index, setIndex] = useState(0);
  const step = useRef(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      step.current += 1;
      const delta = step.current % 5 === 0 ? -1 : 1;
      setCount((value) => Math.max(1, value + delta));
      setIndex((value) => (value + 1) % beats.length);
    }, 2000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className={shell} aria-label="Visitor pulse">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/visitor-pulse.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <h3 className="text-sm font-medium tracking-tight">Visitor pulse</h3>
        </div>
        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1f6a4e] dark:text-[#8fd0b4]">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full rounded-full bg-[#1f6a4e] opacity-50 motion-safe:animate-ping dark:bg-[#8fd0b4]" />
            <span className="relative h-2 w-2 rounded-full bg-[#1f6a4e] dark:bg-[#8fd0b4]" />
          </span>
          Live
        </p>
      </div>
      <p className="mt-3 font-serif text-4xl tabular-nums leading-none">{count}</p>
      <p className={`mt-1 text-xs ${quiet}`}>people on the cedar site</p>
      <p aria-live="polite" className="mt-4 rounded-xl bg-[#efeae0] px-3 py-2 text-sm dark:bg-[#2a2723]">
        {beats[index]}
      </p>
    </section>
  );
}
