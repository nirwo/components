// Copied from packages/react/src/SiteFooter.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import { useId } from "react";
import type { CSSProperties, ReactNode } from "react";

import { cx } from "./cx";

export type FooterLink = { label: string; href: string; isCurrent?: boolean };

export type FooterColumn = { heading: string; links: ReadonlyArray<FooterLink> };

export type SiteFooterProps = {
  /** Logo or product name. */
  brand: ReactNode;
  /** One line under the brand saying what the product is. */
  description?: ReactNode;
  /** Two to four groups of links. Each becomes a navigation landmark named by its heading. */
  columns: ReadonlyArray<FooterColumn>;
  /** Copyright and other legal text. */
  legal?: ReactNode;
  /** Extra content at the end of the bottom row, e.g. a theme or language choice. */
  meta?: ReactNode;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
};

/** Page footer: brand, grouped links, and a bottom row for legal text. */
export function SiteFooter({ brand, description, columns, legal, meta, headingLevel = 2, className }: SiteFooterProps) {
  const baseId = useId();
  const HeadingTag = `h${headingLevel}` as const;
  const hasBottom = Boolean(legal || meta);

  return (
    <footer className={cx("pz-section", "pz-footer", className)}>
      <div className="pz-footer__top">
        <div className="pz-footer__brand">
          {brand}
          {description ? <p className="pz-footer__about">{description}</p> : null}
        </div>
        <div className="pz-footer__columns" style={{ "--pz-n": columns.length } as CSSProperties}>
          {columns.map((column, index) => (
            <nav key={column.heading} aria-labelledby={`${baseId}-${index}`}>
              <HeadingTag id={`${baseId}-${index}`} className="pz-footer__heading">
                {column.heading}
              </HeadingTag>
              <ul className="pz-footer__links">
                {column.links.map((link) => (
                  <li key={`${link.label}-${link.href}`}>
                    <a className="pz-footer__link" href={link.href} aria-current={link.isCurrent ? "page" : undefined}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      {hasBottom ? (
        <div className="pz-footer__bottom">
          {legal ? <p className="pz-footer__legal">{legal}</p> : null}
          {meta}
        </div>
      ) : null}
    </footer>
  );
}
