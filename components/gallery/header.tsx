"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Button, SiteNav } from "@prism/react";

import { useTheme } from "@/components/gallery/theme";

/** Three stacked stones. Colours come from the Prism scope so they follow the theme. */
export function CairnMark() {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" className="cs-mark">
      <rect x="4" y="21" width="24" height="4.5" rx="2.25" fill="var(--pz-primary)" />
      <rect x="8" y="14" width="16" height="4.5" rx="2.25" fill="var(--pz-ink-soft)" />
      <rect x="11" y="7" width="10" height="4.5" rx="2.25" fill="var(--pz-ink)" />
    </svg>
  );
}

function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const nextTheme = theme === "dark" ? "light" : "dark";

  return (
    <Button variant="quiet" size="sm" onClick={toggle} aria-label={`Switch to ${nextTheme} theme`} className="cs-theme">
      <svg viewBox="0 0 24 24" className="cs-theme__sun" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path
          strokeLinecap="round"
          d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.1 5.1l1.6 1.6M17.3 17.3l1.6 1.6M18.9 5.1l-1.6 1.6M6.7 17.3l-1.6 1.6"
        />
      </svg>
      <svg viewBox="0 0 24 24" className="cs-theme__moon" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.5 14.5A6.2 6.2 0 0 1 9.2 5.2 6.4 6.4 0 1 0 15.5 14.5Z" />
      </svg>
    </Button>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const isPrism = pathname.startsWith("/prism");

  const links = [
    { label: "Instruments", href: "/", isCurrent: !isPrism },
    { label: "Prism kit", href: "/prism", isCurrent: isPrism },
  ];

  return (
    <div className="cs-header" data-page={isPrism ? "prism" : "gallery"}>
      <SiteNav
        label="Site"
        brand={
          <Link href="/" className="cs-brand">
            <CairnMark />
            <span>
              Cairn
              <span className="cs-brand__tag">Dashboard instruments</span>
            </span>
          </Link>
        }
        links={links}
        actions={<ThemeToggle />}
      />
    </div>
  );
}
