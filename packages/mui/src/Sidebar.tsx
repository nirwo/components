// Copied from packages/react/src/Sidebar.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useState } from "react";
import type { ReactNode } from "react";

import { cx } from "./cx";

export type SidebarItem = {
  id: string;
  label: string;
  href?: string;
  icon?: ReactNode;
  badge?: ReactNode;
  isCurrent?: boolean;
  onSelect?: () => void;
};

export type SidebarSection = {
  label?: string;
  items: ReadonlyArray<SidebarItem>;
};

export type SidebarProps = {
  /** Brand mark or workspace switcher at the top of the rail. */
  header?: ReactNode;
  /** Grouped navigation links or buttons. */
  sections: ReadonlyArray<SidebarSection>;
  /** Account card or secondary controls pinned at the bottom. */
  footer?: ReactNode;
  /** Controlled collapsed state. */
  isCollapsed?: boolean;
  /** Initial collapsed state when uncontrolled. */
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Allow the user to toggle the rail between expanded and icon-only. */
  isCollapsible?: boolean;
  /** Accessible name for the navigation landmark. */
  label?: string;
  className?: string;
};

/** Collapsible app sidebar with grouped navigation, badges, and header/footer slots. */
export function Sidebar({
  header,
  sections,
  footer,
  isCollapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  isCollapsible = true,
  label = "Workspace navigation",
  className,
}: SidebarProps) {
  const [innerCollapsed, setInnerCollapsed] = useState(defaultCollapsed);
  const collapsed = isCollapsed ?? innerCollapsed;

  const toggle = () => {
    const next = !collapsed;
    setInnerCollapsed(next);
    onCollapsedChange?.(next);
  };

  return (
    <aside className={cx("pz-sidebar", className)} data-collapsed={collapsed ? "" : undefined}>
      {(header || isCollapsible) && (
        <div className="pz-sidebar__head">
          {header ? <div className="pz-sidebar__brand">{header}</div> : null}
          {isCollapsible ? (
            <button
              type="button"
              className="pz-sidebar__toggle"
              aria-expanded={!collapsed}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={toggle}
            >
              <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
                <path
                  d={collapsed ? "M8 5l5 5-5 5" : "M12 5l-5 5 5 5"}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          ) : null}
        </div>
      )}

      <nav className="pz-sidebar__nav" aria-label={label}>
        {sections.map((section, sectionIndex) => (
          <div key={section.label ?? `section-${sectionIndex}`} className="pz-sidebar__section">
            {section.label ? <p className="pz-sidebar__label">{section.label}</p> : null}
            <ul className="pz-sidebar__list">
              {section.items.map((item) => {
                const content = (
                  <>
                    {item.icon ? (
                      <span className="pz-sidebar__icon" aria-hidden="true">
                        {item.icon}
                      </span>
                    ) : (
                      <span className="pz-sidebar__dot" aria-hidden="true" />
                    )}
                    <span className="pz-sidebar__text">{item.label}</span>
                    {item.badge !== undefined ? <span className="pz-sidebar__badge">{item.badge}</span> : null}
                  </>
                );
                return (
                  <li key={item.id}>
                    {item.href ? (
                      <a
                        href={item.href}
                        className="pz-sidebar__item"
                        aria-current={item.isCurrent ? "page" : undefined}
                        title={collapsed ? item.label : undefined}
                        onClick={item.onSelect}
                      >
                        {content}
                      </a>
                    ) : (
                      <button
                        type="button"
                        className="pz-sidebar__item"
                        aria-current={item.isCurrent ? "page" : undefined}
                        title={collapsed ? item.label : undefined}
                        onClick={item.onSelect}
                      >
                        {content}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {footer ? <div className="pz-sidebar__foot">{footer}</div> : null}
    </aside>
  );
}
