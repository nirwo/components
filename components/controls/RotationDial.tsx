"use client";

import Image from "next/image";
import { useId, useState } from "react";

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

function clamp(value: number) {
  return ((value % 360) + 360) % 360;
}

function angleFromPointer(node: HTMLElement, clientX: number, clientY: number) {
  const rect = node.getBoundingClientRect();
  const rad = Math.atan2(clientY - (rect.top + rect.height / 2), clientX - (rect.left + rect.width / 2));
  return clamp(Math.round((rad * 180) / Math.PI + 90));
}

export type RotationDialProps = {
  initial?: number;
};

/** Drag or use the arrow keys to set an angle. */
export function RotationDial({ initial = 32 }: RotationDialProps) {
  const helpId = useId();
  const [value, setValue] = useState(clamp(initial));

  function nudge(delta: number) {
    setValue((current) => clamp(current + delta));
  }

  return (
    <section className={shell} aria-label="Rotation dial">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/rotation-dial.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <h3 className="text-sm font-medium tracking-tight">Rotation dial</h3>
        </div>
        <p className="font-serif text-2xl tabular-nums leading-none">{value}°</p>
      </div>
      <div
        role="slider"
        tabIndex={0}
        aria-valuemin={0}
        aria-valuemax={359}
        aria-valuenow={value}
        aria-label="Rotation"
        aria-describedby={helpId}
        className="relative mx-auto mt-3 h-36 w-36 cursor-grab touch-none rounded-full active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b5522a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffcf6] dark:focus-visible:ring-[#e7a36f] dark:focus-visible:ring-offset-[#1d1b17]"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          setValue(angleFromPointer(event.currentTarget, event.clientX, event.clientY));
        }}
        onPointerMove={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
          setValue(angleFromPointer(event.currentTarget, event.clientX, event.clientY));
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight" || event.key === "ArrowUp") {
            event.preventDefault();
            nudge(event.shiftKey ? 15 : 1);
          } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
            event.preventDefault();
            nudge(event.shiftKey ? -15 : -1);
          } else if (event.key === "Home") {
            event.preventDefault();
            setValue(0);
          } else if (event.key === "End") {
            event.preventDefault();
            setValue(359);
          }
        }}
      >
        <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true">
          <circle cx="60" cy="60" r="48" fill="none" strokeWidth="8" className="stroke-[#efeae0] dark:stroke-[#2a2723]" />
          <line
            x1="60"
            y1="60"
            x2="60"
            y2="20"
            strokeWidth="3"
            strokeLinecap="round"
            transform={`rotate(${value} 60 60)`}
            className="stroke-[#b5522a] dark:stroke-[#e7a36f]"
          />
          <circle cx="60" cy="60" r="4" className="fill-[#1d1a16] dark:fill-[#f4efe6]" />
        </svg>
      </div>
      <p id={helpId} className={`mt-2 text-center text-xs ${quiet}`}>
        Drag the dial. Arrow keys step by 1°, Shift by 15°.
      </p>
    </section>
  );
}
