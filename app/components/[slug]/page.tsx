import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DetailView } from "@/components/gallery/DetailView";
import { catalog, getEntry } from "@/lib/catalog";

export function generateStaticParams() {
  return catalog.map((entry) => ({ slug: entry.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = getEntry(slug);
  if (!entry) return { title: "Missing instrument" };
  return { title: entry.name, description: entry.description };
}

export default async function ComponentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = getEntry(slug);
  if (!entry) notFound();
  const source = fs.readFileSync(path.join(process.cwd(), entry.file), "utf8");

  return (
    <main id="content">
      <DetailView slug={entry.slug} source={source} />
    </main>
  );
}
