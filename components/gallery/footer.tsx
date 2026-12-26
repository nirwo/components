import { SiteFooter as PrismFooter } from "@prism/react";

import { CairnMark } from "@/components/gallery/header";
import { VibeSwapSlot } from "@/components/gallery/vibeswap-slot";
import { catalog, categories } from "@/lib/catalog";

const columns = [
  {
    heading: "Instruments",
    links: categories.map((item) => ({ label: item.label, href: `/?category=${item.id}` })),
  },
  {
    heading: "Kits",
    links: [
      { label: "Cairn gallery", href: "/" },
      { label: "Prism showcase", href: "/prism" },
      { label: "Prism website sections", href: "/prism#sections" },
    ],
  },
];

export function SiteFooter() {
  return (
    <div className="cs-footer">
      <div className="cs-vibe-row">
        <VibeSwapSlot slot="s_cairn" />
      </div>
      <PrismFooter
        brand={
          <span className="cs-brand">
            <CairnMark />
            Cairn
          </span>
        }
        description={`${catalog.length} self-contained instruments. Copy a file, keep the Tailwind classes.`}
        columns={columns}
        legal="Cairn and Prism are original work. Every component ships as one readable file."
      />
    </div>
  );
}
