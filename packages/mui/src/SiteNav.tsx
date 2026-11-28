// Copied from packages/react/src/SiteNav.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useId, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";

import { Button } from "./Button";
import { cx } from "./cx";

export type SiteNavLink = { label: string; href: string; isCurrent?: boolean };

export type SiteNavProps = {
  /** Logo or site name, usually a link to the home page. */
  brand: ReactNode;
  links: ReadonlyArray<SiteNavLink>;
  /** Buttons at the end of the bar, e.g. sign in. */
  actions?: ReactNode;
  /** Accessible name for the link landmark. */
  label?: string;
  /** Text on the button that opens the links when the header is narrow. */
  menuLabel?: string;
  className?: string;
};

/** Website header: brand, links and actions in a row, folding into a menu button when it runs out of room. */
export function SiteNav({ brand, links, actions, label = "Main", menuLabel = "Menu", className }: SiteNavProps) {
  const baseId = useId();
  const toggleId = `${baseId}-toggle`;
  const panelId = `${baseId}-panel`;
  const [isOpen, setIsOpen] = useState(false);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "Escape" || !isOpen) return;
    setIsOpen(false);
    document.getElementById(toggleId)?.focus();
  };

  return (
    <header className={cx("pz-sitenav", className)} onKeyDown={onKeyDown}>
      <div className="pz-sitenav__bar">
        <div className="pz-sitenav__brand">{brand}</div>
        <Button
          id={toggleId}
          variant="quiet"
          className="pz-sitenav__toggle"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setIsOpen(!isOpen)}
        >
          <span className="pz-sitenav__bars" aria-hidden="true" />
          {menuLabel}
        </Button>
        <div id={panelId} className="pz-sitenav__panel" data-open={isOpen ? "" : undefined}>
          <nav aria-label={label}>
            <ul className="pz-sitenav__links">
              {links.map((link) => (
                <li key={`${link.label}-${link.href}`}>
                  <a
                    className="pz-sitenav__link"
                    href={link.href}
                    aria-current={link.isCurrent ? "page" : undefined}
                    onClick={() => setIsOpen(false)}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          {actions ? <div className="pz-sitenav__actions">{actions}</div> : null}
        </div>
      </div>
    </header>
  );
}
