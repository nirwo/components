"use client";

import Link from "next/link";
import { useState } from "react";
import { demos } from "@/components/gallery/registry";
import { categoryById, type CatalogSlug, getEntry } from "@/lib/catalog";

export function DetailView({ slug, source }: { slug: CatalogSlug; source: string }) {
  const entry = getEntry(slug);
  const Demo = demos[slug];
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  if (!entry) return null;
  const category = categoryById(entry.category);
  const lines = source.replace(/\n$/, "").split("\n");

  async function copy() {
    try {
      await navigator.clipboard.writeText(source);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    window.setTimeout(() => setStatus("idle"), 2000);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-10">
      <Link
        href={`/?category=${entry.category}`}
        className="text-xs font-medium text-[#8d3e1e] underline-offset-2 hover:underline dark:text-[#e7a36f]"
      >
        {category.label}
      </Link>
      <h1 className="mt-2 font-serif text-4xl italic leading-tight text-[#1d1a16] dark:text-[#f4efe6]">{entry.name}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#4f4940] dark:text-[#c4baad]">{entry.description}</p>

      <div className="mt-6 rounded-3xl border border-dashed border-[#e4dcd0] bg-[#f7f4ee] p-4 sm:p-6 dark:border-[#34302a] dark:bg-[#171614]">
        <div className="mx-auto max-w-md">
          <Demo />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-[#1d1a16] dark:text-[#f4efe6]">
          Source
          <span className="ml-2 font-mono text-xs font-normal text-[#4f4940] dark:text-[#c4baad]">{entry.file}</span>
        </h2>
        <button
          type="button"
          onClick={copy}
          className="rounded-full bg-[#8d3e1e] px-4 py-2 text-sm font-medium text-white dark:bg-[#e7a36f] dark:text-[#1d1a16]"
        >
          {status === "copied" ? "Copied" : status === "failed" ? "Copy failed" : "Copy code"}
        </button>
      </div>
      <p className="mt-2 text-xs text-[#4f4940] dark:text-[#c4baad]" aria-live="polite">
        {status === "copied"
          ? "The file is on your clipboard."
          : status === "failed"
            ? "Clipboard is blocked. Select the source and copy it manually."
            : "The full component file. It depends only on React and Tailwind."}
      </p>
      <div
        className="mt-3 max-h-[32rem] overflow-auto rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] text-xs leading-5 text-[#1d1a16] dark:border-[#34302a] dark:bg-[#141311] dark:text-[#f4efe6]"
        aria-label="Component source"
      >
        <pre className="min-w-max p-4 font-mono">
          {lines.map((line, index) => (
            <span key={index} className="flex">
              <span className="w-10 shrink-0 select-none pr-3 text-right text-[#a89884]">{index + 1}</span>
              <span className="whitespace-pre">{line.length > 0 ? line : " "}</span>
            </span>
          ))}
        </pre>
      </div>
    </div>
  );
}
