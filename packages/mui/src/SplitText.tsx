// Copied from packages/react/src/SplitText.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { Fragment, useLayoutEffect, useRef } from "react";
import type { CSSProperties, RefObject } from "react";

import { cx } from "./cx";
import { useEntrance } from "./motion/useEntrance";

export type SplitTextProps = {
  /** Plain text. It is read out once as a whole; the animated pieces are hidden from assistive tech. */
  text: string;
  /** Element to render, usually the heading level that fits the page outline. */
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span" | "div";
  /** What arrives one after another. Lines are measured in the browser, so they follow the real wrapping. */
  by?: "word" | "char" | "line";
  /** Milliseconds between pieces. Defaults to the kit's stagger (shorter for characters). */
  stagger?: number;
  /** Milliseconds before the first piece. */
  delay?: number;
  /** Play once. When false it plays again each time it scrolls back into view. */
  once?: boolean;
  className?: string;
};

function toChars(word: string): string[] {
  if (typeof Intl.Segmenter === "undefined") return Array.from(word);
  return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(word), (part) => part.segment);
}

function indexVar(index: number): CSSProperties {
  return { "--pz-i": index } as CSSProperties;
}

/** Gives every word on the same visual line the same index, so a line arrives as one piece. */
function useLineIndexes(ref: RefObject<HTMLElement | null>, isActive: boolean, trigger: string) {
  useLayoutEffect(() => {
    const words = ref.current?.querySelectorAll<HTMLElement>(".pz-split__word");
    if (!isActive || !words) return;
    let line = -1;
    let lastTop = Number.NaN;
    const tops = Array.from(words, (word) => word.offsetTop);
    words.forEach((word, index) => {
      if (tops[index] !== lastTop) line += 1;
      lastTop = tops[index];
      word.style.setProperty("--pz-i", String(line));
    });
  }, [ref, isActive, trigger]);
}

function Word({ word, start, by }: { word: string; start: number; by: SplitTextProps["by"] }) {
  if (by === "char") {
    return (
      <span className="pz-split__word">
        {toChars(word).map((char, offset) => (
          <span key={offset} className="pz-split__piece" style={indexVar(start + offset)}>
            {char}
          </span>
        ))}
      </span>
    );
  }
  return (
    <span className="pz-split__word pz-split__piece" style={by === "word" ? indexVar(start) : undefined}>
      {word}
    </span>
  );
}

/**
 * A headline whose words, characters or lines land one after another on the spring. It plays
 * on load when visible and on scroll otherwise; the text is always in the markup.
 */
export function SplitText({ text, as: Tag = "h2", by = "word", stagger, delay = 0, once = true, className }: SplitTextProps) {
  const ref = useRef<HTMLElement>(null);
  const entrance = useEntrance(ref, { once });
  const words = text.trim().split(/\s+/);
  const starts = words.map((_, index) => (by === "char" ? toChars(words.slice(0, index).join("")).length : index));
  const vars = {
    ...(delay ? { "--pz-split-delay": `${delay}ms` } : {}),
    ...(stagger === undefined ? {} : { "--pz-split-stagger": `${stagger}ms` }),
  } as CSSProperties;

  useLineIndexes(ref, by === "line", `${text}|${entrance}`);

  return (
    <Tag
      ref={ref as RefObject<never>}
      className={cx("pz-split", className)}
      data-by={by}
      data-state={entrance === "idle" ? undefined : entrance}
      style={vars}
    >
      <span className="pz-sr">{text}</span>
      <span className="pz-split__visual" aria-hidden="true">
        {words.map((word, index) => (
          <Fragment key={index}>
            {index > 0 ? " " : null}
            <Word word={word} start={starts[index]} by={by} />
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}
