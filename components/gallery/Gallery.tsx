"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { Button, EmptyState, SearchField, StatBand } from "@prism/react";

import { InstrumentCard } from "@/components/gallery/InstrumentCard";
import { catalog, categories, isCategory, type CatalogEntry, type CategoryId } from "@/lib/catalog";

const SEARCH_ID = "cs-search";

const STATS = [
  { value: String(catalog.length), label: "instruments" },
  { value: String(categories.length), label: "categories" },
  { value: "1 file", label: "per instrument, no shared runtime" },
  { value: "2 themes", label: "light and dark, from the same classes" },
];

function countIn(id: CategoryId) {
  return catalog.filter((entry) => entry.category === id).length;
}

/** Focus the filter with "/" from anywhere on the page, unless the user is already typing. */
function useSlashToSearch() {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      event.preventDefault();
      document.getElementById(SEARCH_ID)?.focus();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}

export function Gallery() {
  const params = useSearchParams();
  const router = useRouter();
  const raw = params.get("category");
  const category: CategoryId | "all" = isCategory(raw) ? raw : "all";
  const [query, setQuery] = useState("");
  useSlashToSearch();
  const chipsRef = useRef<HTMLDivElement>(null);

  // On narrow screens the chips scroll sideways; keep the chosen one in view.
  useEffect(() => {
    const strip = chipsRef.current;
    const pressed = strip?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!strip || !pressed) return;
    const overflow = pressed.offsetLeft + pressed.offsetWidth - (strip.scrollLeft + strip.clientWidth);
    if (overflow > 0 || pressed.offsetLeft < strip.scrollLeft) strip.scrollLeft = pressed.offsetLeft - 16;
  }, [category]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return catalog.filter((entry) => {
      if (category !== "all" && entry.category !== category) return false;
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

  function clearFilters() {
    setQuery("");
    selectCategory("all");
  }

  const isBrowsingAll = category === "all" && query.trim() === "";

  return (
    <div className="cs-page">
      <header className="cs-hero">
        <div className="cs-hero__grid">
          <div className="cs-hero__copy">
            <p className="cs-eyebrow">
              <span className="cs-eyebrow__dot" aria-hidden="true" />
              Cairn · {catalog.length} live instruments · React &amp; Tailwind
            </p>
            <h1 className="cs-h1">
              A shelf of <em>quiet</em> tools for busy dashboards.
            </h1>
            <p className="cs-lede">
              Gauges, maritime telemetry, controls, and status panels drawn in one tactile visual language. Every card
              below is live: drag it, toggle it, then open its source and copy the file.
            </p>
            <div className="cs-hero__actions">
              <button type="button" className="cs-hero__pill" onClick={() => selectCategory("maritime")}>
                <Image
                  src="/icons/cat-maritime.jpg"
                  alt=""
                  width={22}
                  height={22}
                  sizes="22px"
                  className="cs-chip__icon"
                  aria-hidden="true"
                />
                <span>New: Maritime &amp; Telemetry</span>
                <span className="cs-hero__pill-arrow" aria-hidden="true">
                  →
                </span>
              </button>
            </div>
          </div>
          <figure className="cs-hero__visual">
            <Image
              src="/icons/cairn-emblem.jpg"
              alt="Sculpted copper, slate, and limestone cairn stones resting on a calibrated stone dial"
              width={260}
              height={260}
              sizes="(max-width: 780px) 220px, 260px"
              priority
              fetchPriority="high"
              className="cs-hero__img"
            />
            <figcaption className="cs-hero__caption">
              <span>{categories.length} shelves</span>
              <span aria-hidden="true">·</span>
              <span>Copper &amp; stoneware</span>
            </figcaption>
          </figure>
        </div>
        <StatBand stats={STATS} className="cs-stats" />
      </header>

      <div className="cs-toolbar">
        <div ref={chipsRef} role="group" aria-label="Categories" className="cs-chips">
          <Chip
            isPressed={category === "all"}
            count={catalog.length}
            icon="/icons/cairn-emblem.jpg"
            onClick={() => selectCategory("all")}
          >
            All
          </Chip>
          {categories.map((item) => (
            <Chip
              key={item.id}
              isPressed={category === item.id}
              count={countIn(item.id)}
              icon={item.icon}
              onClick={() => selectCategory(item.id)}
            >
              {item.label}
            </Chip>
          ))}
        </div>
        <SearchField
          id={SEARCH_ID}
          className="cs-search"
          label="Filter instruments by name"
          isLabelHidden
          placeholder="Filter by name"
          value={query}
          onValueChange={setQuery}
          shortcut="/"
        />
      </div>

      <p className="pz-sr" aria-live="polite">
        Showing {visible.length} {visible.length === 1 ? "instrument" : "instruments"}
      </p>

      {visible.length === 0 ? (
        <EmptyState
          className="cs-empty"
          headingLevel={2}
          illustration={
            <Image
              src="/icons/empty-shelf.jpg"
              alt=""
              width={112}
              height={112}
              sizes="112px"
              className="cs-empty__art"
            />
          }
          title="Nothing on the shelf matches"
          action={<Button onClick={clearFilters}>Clear the filter</Button>}
        >
          Try a shorter word, or look across every category.
        </EmptyState>
      ) : isBrowsingAll ? (
        <ShelfByCategory onSelect={selectCategory} />
      ) : (
        <FilteredShelf entries={visible} categoryId={category} />
      )}
    </div>
  );
}

/** The default view: one titled shelf per category, so 48 cards read as six groups. */
function ShelfByCategory({ onSelect }: { onSelect: (id: CategoryId) => void }) {
  return (
    <div className="cs-shelves">
      {categories.map((item, index) => (
        <section key={item.id} className="cs-shelf" aria-labelledby={`shelf-${item.id}`}>
          <div className="cs-shelf__head">
            <div className="cs-shelf__title-group">
              <span className="cs-shelf__icon" aria-hidden="true">
                <Image
                  src={item.icon}
                  alt=""
                  width={52}
                  height={52}
                  sizes="52px"
                  loading={index === 0 ? "eager" : "lazy"}
                />
              </span>
              <div>
                <h2 id={`shelf-${item.id}`} className="cs-h2">
                  {item.label}
                </h2>
                <p className="cs-shelf__blurb">{item.blurb}</p>
              </div>
            </div>
            <Button variant="quiet" size="sm" onClick={() => onSelect(item.id)}>
              Only {item.label.toLowerCase()}
            </Button>
          </div>
          <CardGrid entries={catalog.filter((entry) => entry.category === item.id)} />
        </section>
      ))}
    </div>
  );
}

function FilteredShelf({ entries, categoryId }: { entries: CatalogEntry[]; categoryId: CategoryId | "all" }) {
  const active = categories.find((item) => item.id === categoryId);
  return (
    <section className="cs-shelf" aria-labelledby="shelf-results">
      <div className="cs-shelf__head">
        <div className="cs-shelf__title-group">
          {active ? (
            <span className="cs-shelf__icon" aria-hidden="true">
              <Image src={active.icon} alt="" width={52} height={52} sizes="52px" />
            </span>
          ) : null}
          <div>
            <h2 id="shelf-results" className="cs-h2">
              {active ? active.label : "Matching instruments"}
            </h2>
            <p className="cs-shelf__blurb">{active ? active.blurb : `${entries.length} found across the shelf.`}</p>
          </div>
        </div>
        <Link href="/" className="pz-btn" data-variant="quiet" data-size="sm">
          Back to every shelf
        </Link>
      </div>
      <CardGrid entries={entries} showCategory={!active} />
    </section>
  );
}

function CardGrid({ entries, showCategory = false }: { entries: CatalogEntry[]; showCategory?: boolean }) {
  return (
    <ul className="cs-grid">
      {entries.map((entry) => (
        <li key={entry.slug} id={entry.slug} className="cs-grid__item">
          <InstrumentCard entry={entry} showCategory={showCategory} />
        </li>
      ))}
    </ul>
  );
}

function Chip({
  isPressed,
  count,
  icon,
  onClick,
  children,
}: {
  isPressed: boolean;
  count: number;
  icon: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button type="button" aria-pressed={isPressed} onClick={onClick} className="cs-chip">
      <Image src={icon} alt="" width={24} height={24} sizes="24px" className="cs-chip__icon" aria-hidden="true" />
      {children}
      <span className="cs-chip__count">{count}</span>
    </button>
  );
}
