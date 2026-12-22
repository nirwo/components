// Copied from packages/react/src/TreeView.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useMemo, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";

import { cx } from "./cx";

export type TreeNode = {
  id: string;
  label: string;
  meta?: string;
  icon?: ReactNode;
  children?: ReadonlyArray<TreeNode>;
};

export type TreeViewProps = {
  /** Hierarchical tree items. */
  nodes: ReadonlyArray<TreeNode>;
  /** Controlled selected node id. */
  selectedId?: string;
  /** Initial selected node id when uncontrolled. */
  defaultSelectedId?: string;
  onSelect?: (node: TreeNode) => void;
  /** Node ids expanded initially. */
  defaultExpandedIds?: ReadonlyArray<string>;
  /** Accessible name for the tree widget. */
  label?: string;
  className?: string;
};

type FlatEntry = {
  node: TreeNode;
  depth: number;
  parentId: string | null;
  hasChildren: boolean;
  isExpanded: boolean;
};

function flatten(
  nodes: ReadonlyArray<TreeNode>,
  expanded: ReadonlySet<string>,
  depth = 1,
  parentId: string | null = null,
): FlatEntry[] {
  const out: FlatEntry[] = [];
  for (const node of nodes) {
    const hasChildren = Boolean(node.children && node.children.length > 0);
    const isExpanded = hasChildren && expanded.has(node.id);
    out.push({ node, depth, parentId, hasChildren, isExpanded });
    if (isExpanded && node.children) {
      out.push(...flatten(node.children, expanded, depth + 1, node.id));
    }
  }
  return out;
}

/** Expandable hierarchical tree with full WAI-ARIA keyboard navigation. */
export function TreeView({
  nodes,
  selectedId,
  defaultSelectedId,
  onSelect,
  defaultExpandedIds = [],
  label = "Tree",
  className,
}: TreeViewProps) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(defaultExpandedIds));
  const [innerSelected, setInnerSelected] = useState(defaultSelectedId ?? nodes[0]?.id ?? "");
  const currentSelected = selectedId ?? innerSelected;
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const visible = useMemo(() => flatten(nodes, expanded), [nodes, expanded]);
  const focusableId = visible.some((entry) => entry.node.id === currentSelected)
    ? currentSelected
    : (visible[0]?.node.id ?? "");

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectNode = (node: TreeNode) => {
    setInnerSelected(node.id);
    onSelect?.(node);
  };

  const focusById = (id: string) => {
    requestAnimationFrame(() => itemRefs.current[id]?.focus());
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, entry: FlatEntry, index: number) => {
    const isRtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const openKey = isRtl ? "ArrowLeft" : "ArrowRight";
    const closeKey = isRtl ? "ArrowRight" : "ArrowLeft";
    if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = visible[index + 1];
      if (next) focusById(next.node.id);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const prev = visible[index - 1];
      if (prev) focusById(prev.node.id);
    } else if (event.key === "Home") {
      event.preventDefault();
      if (visible[0]) focusById(visible[0].node.id);
    } else if (event.key === "End") {
      event.preventDefault();
      const last = visible[visible.length - 1];
      if (last) focusById(last.node.id);
    } else if (event.key === openKey) {
      event.preventDefault();
      if (entry.hasChildren) {
        if (!entry.isExpanded) {
          toggleExpand(entry.node.id);
        } else if (entry.node.children?.[0]) {
          focusById(entry.node.children[0].id);
        }
      }
    } else if (event.key === closeKey) {
      event.preventDefault();
      if (entry.hasChildren && entry.isExpanded) {
        toggleExpand(entry.node.id);
      } else if (entry.parentId) {
        focusById(entry.parentId);
      }
    }
  };

  return (
    <div className={cx("pz-tree", className)} role="tree" aria-label={label}>
      {visible.map((entry, index) => {
        const isSelected = entry.node.id === currentSelected;
        return (
          <button
            key={entry.node.id}
            ref={(el) => {
              itemRefs.current[entry.node.id] = el;
            }}
            type="button"
            role="treeitem"
            aria-level={entry.depth}
            aria-selected={isSelected}
            aria-expanded={entry.hasChildren ? entry.isExpanded : undefined}
            tabIndex={entry.node.id === focusableId ? 0 : -1}
            className="pz-tree__item"
            style={{ paddingInlineStart: `${(entry.depth - 1) * 20 + 10}px` }}
            onClick={() => {
              selectNode(entry.node);
              if (entry.hasChildren) toggleExpand(entry.node.id);
            }}
            onKeyDown={(event) => onKeyDown(event, entry, index)}
          >
            <span className="pz-tree__caret" data-open={entry.isExpanded ? "" : undefined} aria-hidden="true">
              {entry.hasChildren ? (
                <svg viewBox="0 0 12 12" width="12" height="12">
                  <path
                    d="M4 2.5L8 6l-4 3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : null}
            </span>
            {entry.node.icon ? (
              <span className="pz-tree__icon" aria-hidden="true">
                {entry.node.icon}
              </span>
            ) : null}
            <span className="pz-tree__label">{entry.node.label}</span>
            {entry.node.meta ? <span className="pz-tree__meta">{entry.node.meta}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
