"use client";

import Link from "next/link";

import { Badge } from "@prism/react";

import { demos } from "@/components/gallery/registry";
import { categoryById, type CatalogEntry } from "@/lib/catalog";

type InstrumentCardProps = {
  entry: CatalogEntry;
  /** Show the category badge when cards from several categories sit together. */
  showCategory?: boolean;
};

/** One instrument on the shelf: its name, the live demo on a sunken stage, and a line on what it is for. */
export function InstrumentCard({ entry, showCategory = false }: InstrumentCardProps) {
  const Demo = demos[entry.slug];

  return (
    <article className="cs-card" aria-labelledby={`card-${entry.slug}`}>
      <div className="cs-card__stage">
        <Demo />
      </div>
      <div className="cs-card__body">
        <div className="cs-card__title-row">
          <h3 id={`card-${entry.slug}`} className="cs-card__title">
            <Link href={`/components/${entry.slug}`} className="cs-card__link">
              {entry.name}
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </h3>
          {showCategory ? <Badge>{categoryById(entry.category).label}</Badge> : null}
        </div>
        <p className="cs-card__copy">{entry.description}</p>
      </div>
    </article>
  );
}
