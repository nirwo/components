"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";

const modes = ["Heat", "Cool", "Off"] as const;
type Mode = (typeof modes)[number];

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b5522a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffcf6] dark:focus-visible:ring-[#e7a36f] dark:focus-visible:ring-offset-[#1d1b17]";

function clamp(value: number) {
  return Math.min(30, Math.max(16, Math.round(value * 2) / 2));
}

function fromPointer(node: HTMLElement, clientX: number, clientY: number) {
  const rect = node.getBoundingClientRect();
  const rad = Math.atan2(clientY - (rect.top + rect.height / 2), clientX - (rect.left + rect.width / 2));
  const deg = ((rad * 180) / Math.PI + 90 + 360) % 360;
  const sweep = deg > 180 ? deg - 360 : deg;
  const limited = Math.max(-120, Math.min(120, sweep));
  return clamp(16 + ((limited + 120) / 240) * 14);
}

export type ClimateKnobProps = {
  initial?: number;
  initialMode?: Mode;
};

/** A room setpoint with heat, cool, and off. */
export function ClimateKnob({ initial = 21, initialMode = "Heat" }: ClimateKnobProps) {
  const helpId = useId();
  const radioRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [temp, setTemp] = useState(clamp(initial));
  const [mode, setMode] = useState<Mode>(initialMode);
  const off = mode === "Off";
  const angle = ((temp - 16) / 14) * 240 - 120;

  return (
    <section className={shell} aria-label="Climate knob">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/climate-knob.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <h3 className="text-sm font-medium tracking-tight">Climate knob</h3>
        </div>
        <p className="font-serif text-2xl tabular-nums leading-none">
          {temp.toFixed(1)}°
          <span className={`ml-2 font-sans text-xs ${quiet}`}>{off ? "Idle" : mode}</span>
        </p>
      </div>
      <div className="mt-3 flex items-center justify-center gap-4">
        <button
          type="button"
          disabled={off}
          aria-label="Decrease setpoint"
          onClick={() => setTemp((value) => clamp(value - 0.5))}
          className={`h-9 w-9 rounded-full border border-[#e4dcd0] text-lg transition hover:bg-[#efeae0] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#34302a] dark:hover:bg-[#2a2723] ${focusRing}`}
        >
          −
        </button>
        <div
          role="slider"
          tabIndex={0}
          aria-valuemin={16}
          aria-valuemax={30}
          aria-valuenow={temp}
          aria-valuetext={`${temp} degrees Celsius`}
          aria-disabled={off || undefined}
          aria-label="Room setpoint"
          aria-describedby={helpId}
          className={`relative h-28 w-28 touch-none rounded-full transition-opacity ${
            off ? "cursor-not-allowed opacity-45" : "cursor-grab active:cursor-grabbing"
          } ${focusRing}`}
          onPointerDown={(event) => {
            if (off) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            setTemp(fromPointer(event.currentTarget, event.clientX, event.clientY));
          }}
          onPointerMove={(event) => {
            if (off || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
            setTemp(fromPointer(event.currentTarget, event.clientX, event.clientY));
          }}
          onKeyDown={(event) => {
            if (off) return;
            if (event.key === "ArrowRight" || event.key === "ArrowUp") {
              event.preventDefault();
              setTemp((value) => clamp(value + 0.5));
            } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
              event.preventDefault();
              setTemp((value) => clamp(value - 0.5));
            } else if (event.key === "Home") {
              event.preventDefault();
              setTemp(16);
            } else if (event.key === "End") {
              event.preventDefault();
              setTemp(30);
            }
          }}
        >
          <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true">
            <path
              d="M28 86 A 42 42 0 1 1 92 86"
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              className="stroke-[#efeae0] dark:stroke-[#2a2723]"
            />
            <line
              x1="60"
              y1="60"
              x2="60"
              y2="28"
              strokeWidth="3"
              strokeLinecap="round"
              transform={`rotate(${angle.toFixed(1)} 60 60)`}
              className={mode === "Cool" ? "stroke-[#1f4e78] dark:stroke-[#a9cce6]" : "stroke-[#b5522a] dark:stroke-[#e7a36f]"}
            />
            <circle cx="60" cy="60" r="4" className="fill-[#1d1a16] dark:fill-[#f4efe6]" />
          </svg>
        </div>
        <button
          type="button"
          disabled={off}
          aria-label="Increase setpoint"
          onClick={() => setTemp((value) => clamp(value + 0.5))}
          className={`h-9 w-9 rounded-full border border-[#e4dcd0] text-lg transition hover:bg-[#efeae0] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#34302a] dark:hover:bg-[#2a2723] ${focusRing}`}
        >
          +
        </button>
      </div>
      <div role="radiogroup" aria-label="Climate mode" className="mt-3 grid grid-cols-3 gap-1.5">
        {modes.map((item, index) => {
          const active = item === mode;
          return (
            <button
              key={item}
              ref={(el) => {
                radioRefs.current[index] = el;
              }}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              onClick={() => setMode(item)}
              onKeyDown={(event) => {
                if (event.key !== "ArrowRight" && event.key !== "ArrowDown" && event.key !== "ArrowLeft" && event.key !== "ArrowUp") {
                  return;
                }
                event.preventDefault();
                const delta = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
                const next = (index + delta + modes.length) % modes.length;
                setMode(modes[next]);
                radioRefs.current[next]?.focus();
              }}
              className={`rounded-full px-2 py-1.5 text-xs font-medium transition active:scale-95 ${focusRing} ${
                active
                  ? "bg-[#1d1a16] text-[#f4efe6] dark:bg-[#f4efe6] dark:text-[#1d1a16]"
                  : "bg-[#efeae0] hover:bg-[#e5ded0] dark:bg-[#2a2723] dark:hover:bg-[#35312c]"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
      <p id={helpId} className="sr-only">
        Drag the knob or use arrow keys to change the setpoint by half a degree.
      </p>
    </section>
  );
}
