"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { demos } from "@/components/gallery/registry";
import { catalog, categories, isCategory, type CategoryId } from "@/lib/catalog";

export function Gallery() {
  const params = useSearchParams();
  const router = useRouter();
  const raw = params.get("category");
  const category: CategoryId | "all" = isCategory(raw) ? raw : "all";
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return catalog.filter((entry) => {
      const categoryOk = category === "all" || entry.category === category;
      if (!categoryOk) return false;
      if (!needle) return true;
      return `${entry.name} ${entry.description}`.toLowerCase().includes(needle);
    });
  }, [category, query]);

  function selectCategory(id: CategoryId | "all") {
    const next = new URLSearchParams(params.toString());
    if (id === "all") next.delete("category");
    else next.set("category", id);
    const href = next.size ? `/?${next.toString()}` : "/";
    router.replace(href, { scroll: false });
  }

  const active = categories.find((item) => item.id === category);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <div className="max-w-2xl">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#4f4940] dark:text-[#c4baad]">
          {catalog.length} instruments
        </p>
        <h1 className="mt-2 font-serif text-4xl italic leading-tight text-[#1d1a16] sm:text-5xl dark:text-[#f4efe6]">
          A shelf of quiet tools.
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#4f4940] sm:text-base dark:text-[#c4baad]">
          {active ? active.blurb : "Gauges, controls, and status panels with one visual language. Open any card for the source."}
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="toolbar" aria-label="Categories" className="flex gap-2 overflow-x-auto pb-1">
          <FilterChip pressed={category === "all"} onClick={() => selectCategory("all")}>
            All {catalog.length}
          </FilterChip>
          {categories.map((item) => {
            const count = catalog.filter((entry) => entry.category === item.id).length;
            return (
              <FilterChip key={item.id} pressed={category === item.id} onClick={() => selectCategory(item.id)}>
                {item.label} {count}
              </FilterChip>
            );
          })}
        </div>
        <label className="relative block sm:w-64">
          <span className="sr-only">Filter by name</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter by name"
            className="w-full rounded-full border border-[#e4dcd0] bg-[#fffcf6] px-4 py-2 text-sm text-[#1d1a16] outline-none placeholder:text-[#8a8175] focus-visible:border-[#b5522a] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6] dark:focus-visible:border-[#e7a36f]"
          />
        </label>
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {visible.length} instruments
      </p>

      {visible.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-[#e4dcd0] px-6 py-12 text-center dark:border-[#34302a]">
          <p className="font-serif text-2xl italic text-[#1d1a16] dark:text-[#f4efe6]">Nothing matches.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              selectCategory("all");
            }}
            className="mt-4 text-sm font-medium text-[#8d3e1e] underline-offset-2 hover:underline dark:text-[#e7a36f]"
          >
            Clear the filter
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((entry) => {
            const Demo = demos[entry.slug];
            const group = categories.find((item) => item.id === entry.category);
            return (
              <article
                key={entry.slug}
                id={entry.slug}
                className="flex min-w-0 flex-col rounded-3xl border border-[#e4dcd0] bg-[#fffcf6]/70 p-3 [content-visibility:auto] [contain-intrinsic-size:auto_28rem] dark:border-[#34302a] dark:bg-[#1d1b17]/60"
              >
                <div className="flex items-center justify-between gap-3 px-1 pb-2">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#4f4940] dark:text-[#c4baad]">
                    {group?.label}
                  </p>
                  <Link
                    href={`/components/${entry.slug}`}
                    className="rounded-full px-2 py-1 text-xs font-medium text-[#8d3e1e] underline-offset-2 hover:underline dark:text-[#e7a36f]"
                  >
                    View source
                  </Link>
                </div>
                <h2 className="sr-only">{entry.name}</h2>
                <div className="rounded-2xl bg-[#f3efe6] p-3 dark:bg-[#141311]">
                  <Demo />
                </div>
                <p className="px-1 pt-2 text-xs leading-relaxed text-[#4f4940] dark:text-[#c4baad]">{entry.description}</p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function FilterChip({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
        pressed
          ? "bg-[#1d1a16] text-[#f4efe6] dark:bg-[#f4efe6] dark:text-[#1d1a16]"
          : "border border-[#e4dcd0] text-[#1d1a16] hover:border-[#b5522a] dark:border-[#34302a] dark:text-[#f4efe6] dark:hover:border-[#e7a36f]"
      }`}
    >
      {children}
    </button>
  );
}
