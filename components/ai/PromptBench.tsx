"use client";

import { useEffect, useId, useState } from "react";

const models = [
  { id: "ink-small", name: "Ink small", note: "fast, brief" },
  { id: "ink", name: "Ink", note: "balanced" },
  { id: "quill", name: "Quill", note: "longer, careful" },
] as const;

type ModelId = (typeof models)[number]["id"];

const replies: Record<ModelId, string> = {
  "ink-small": "Cedar lane is ready. Checks passed. Rollback is the previous seal.",
  ink: "Release note: the cedar lane shipped with four checks passing, a quieter search path, and a rollback to the previous seal.",
  quill:
    "The cedar lane is published. Search answers in fewer hops, the four release checks passed, and the previous seal remains the rollback if the lane misbehaves.",
};

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type PromptBenchProps = {
  initialPrompt?: string;
};

/** Draft a prompt, pick a model, and preview a local sample reply. */
export function PromptBench({
  initialPrompt = "Write a four-line release note for the cedar lane.",
}: PromptBenchProps) {
  const promptId = useId();
  const [prompt, setPrompt] = useState(initialPrompt);
  const [model, setModel] = useState<ModelId>("ink");
  const [phase, setPhase] = useState<"idle" | "running" | "done">("idle");

  useEffect(() => {
    if (phase !== "running") return;
    const timer = window.setTimeout(() => setPhase("done"), 650);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const tokens = Math.max(1, Math.ceil(prompt.trim().length / 4));
  const selected = models.find((item) => item.id === model) ?? models[1];

  return (
    <section className={shell} aria-label="Prompt bench">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-medium tracking-tight">Prompt bench</h3>
        <p className={`text-xs tabular-nums ${quiet}`}>{tokens} tokens</p>
      </div>
      <label htmlFor={promptId} className={`mt-3 block text-xs ${quiet}`}>
        Prompt
      </label>
      <textarea
        id={promptId}
        value={prompt}
        rows={3}
        onChange={(event) => {
          setPrompt(event.target.value);
          setPhase("idle");
        }}
        className="mt-1 w-full resize-none rounded-xl border border-[#e4dcd0] bg-[#fff] px-3 py-2 text-sm outline-none focus-visible:border-[#b5522a] dark:border-[#34302a] dark:bg-[#141311] dark:focus-visible:border-[#e7a36f]"
      />
      <div role="radiogroup" aria-label="Model" className="mt-3 grid grid-cols-3 gap-1.5">
        {models.map((item) => {
          const active = item.id === model;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => {
                setModel(item.id);
                setPhase("idle");
              }}
              className={`rounded-xl px-2 py-1.5 text-left text-xs ${
                active
                  ? "bg-[#1d1a16] text-[#f4efe6] dark:bg-[#f4efe6] dark:text-[#1d1a16]"
                  : "bg-[#efeae0] text-[#1d1a16] dark:bg-[#2a2723] dark:text-[#f4efe6]"
              }`}
            >
              <span className="block font-medium">{item.name}</span>
              <span className={`block ${active ? "opacity-75" : quiet}`}>{item.note}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className={`text-xs ${quiet}`}>{selected.name} · local preview</p>
        <button
          type="button"
          disabled={prompt.trim().length === 0 || phase === "running"}
          onClick={() => setPhase("running")}
          className="rounded-full bg-[#8d3e1e] px-3 py-1.5 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#e7a36f] dark:text-[#1d1a16]"
        >
          {phase === "running" ? "Thinking" : "Run sample"}
        </button>
      </div>
      <p
        aria-live="polite"
        className="mt-3 min-h-16 rounded-xl bg-[#efeae0] px-3 py-2 text-sm leading-relaxed dark:bg-[#2a2723]"
      >
        {phase === "done"
          ? replies[model]
          : phase === "running"
            ? "Composing a local sample…"
            : "Run the sample to see a canned reply. Nothing leaves this page."}
      </p>
    </section>
  );
}
