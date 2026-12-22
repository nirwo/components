"use client";

import Image from "next/image";
import Link from "next/link";

import { Badge, Breadcrumbs, CodeBlock } from "@prism/react";

import { demos } from "@/components/gallery/registry";
import { catalog, categoryById, type CatalogSlug, getEntry } from "@/lib/catalog";

/** The instruments before and after this one in the same category, for stepping through a shelf. */
function neighbours(slug: CatalogSlug) {
  const entry = getEntry(slug);
  const shelf = catalog.filter((item) => item.category === entry?.category);
  const index = shelf.findIndex((item) => item.slug === slug);
  return { previous: shelf[index - 1], next: shelf[index + 1] };
}

export function DetailView({ slug, source }: { slug: CatalogSlug; source: string }) {
  const entry = getEntry(slug);
  const Demo = demos[slug];
  if (!entry) return null;

  const category = categoryById(entry.category);
  const { previous, next } = neighbours(slug);
  const lineCount = source.replace(/\n$/, "").split("\n").length;

  return (
    <div className="cs-page cs-detail">
      <Breadcrumbs
        items={[
          { label: "Instruments", href: "/" },
          { label: category.label, href: `/?category=${entry.category}` },
          { label: entry.name },
        ]}
      />

      <header className="cs-detail__head">
        <div className="cs-detail__top">
          <span className="cs-detail__icon" aria-hidden="true">
            <Image src={entry.icon} alt="" width={60} height={60} sizes="60px" priority />
          </span>
          <div>
            <h1 className="cs-h1 cs-h1--detail">{entry.name}</h1>
            <p className="cs-lede">{entry.description}</p>
          </div>
        </div>
        <div className="cs-detail__meta">
          <Badge tone="primary">{category.label}</Badge>
          <Badge>React + Tailwind</Badge>
          <Badge>{lineCount} lines</Badge>
        </div>
      </header>

      <section className="cs-detail__stage" aria-labelledby="demo-title">
        <h2 id="demo-title" className="pz-sr">
          Live demo
        </h2>
        <div className="cs-detail__demo">
          <Demo />
        </div>
      </section>

      <section className="cs-detail__source" aria-labelledby="source-title">
        <div className="cs-detail__source-head">
          <h2 id="source-title" className="cs-h2">
            Source
          </h2>
          <p className="cs-shelf__blurb">The whole component in one file. It depends only on React and Tailwind.</p>
        </div>
        <CodeBlock code={source} filename={entry.file} copyLabel="Copy file" copiedLabel="Copied to clipboard" />
      </section>

      <nav className="cs-pager" aria-label={`More in ${category.label}`}>
        {previous ? (
          <Link href={`/components/${previous.slug}`} className="cs-pager__link" rel="prev">
            <span className="cs-pager__dir">Previous</span>
            {previous.name}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={`/components/${next.slug}`} className="cs-pager__link cs-pager__link--next" rel="next">
            <span className="cs-pager__dir">Next</span>
            {next.name}
          </Link>
        ) : null}
      </nav>
    </div>
  );
}
