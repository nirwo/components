// Copied from packages/react/src/ServiceMap.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useId, useRef, useState } from "react";
import type { CSSProperties } from "react";

import { cx } from "./cx";
import { useIsOnScreen } from "./motion/useIsOnScreen";
import { compareSeverity, STATUS_LABEL, worstStatus } from "./monitoring/status";
import type { MonitorStatus } from "./monitoring/status";
import { StatusGlyph } from "./StatusGlyph";

const ROW_HEIGHT = 76;

export type ServiceNode = {
  id: string;
  label: string;
  status: MonitorStatus;
  /** Left to right, from 0: callers on the left, what they depend on to the right. */
  column: number;
  /** A short reading under the name, e.g. "42 ms". */
  metric?: string;
};

/** `from` calls `to`, so trouble at `to` reaches `from`. */
export type ServiceLink = { from: string; to: string };

export type ServiceMapProps = {
  title: string;
  nodes: ReadonlyArray<ServiceNode>;
  links: ReadonlyArray<ServiceLink>;
  /** Stops the traffic flowing along the lines. It also stops on its own while off screen. */
  isPaused?: boolean;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
};

/** Every service that, directly or through others, calls the given one. */
function callersOf(id: string, links: ReadonlyArray<ServiceLink>): Set<string> {
  const found = new Set<string>();
  const queue = [id];
  while (queue.length) {
    const current = queue.shift() as string;
    for (const link of links) {
      if (link.to === current && !found.has(link.from)) {
        found.add(link.from);
        queue.push(link.from);
      }
    }
  }
  return found;
}

/**
 * Services as nodes, calls as lines with traffic flowing along them. A failing service turns its
 * lines red and the summary names who it takes down with it. Point at or focus a node to trace
 * its connections.
 */
export function ServiceMap({ title, nodes: rawNodes, links, isPaused = false, headingLevel = 3, className }: ServiceMapProps) {
  const titleId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const isOnScreen = useIsOnScreen(ref);
  const [activeId, setActiveId] = useState<string | null>(null);
  const Heading = `h${headingLevel}` as const;
  const nodes = rawNodes.map((node) => ({
    ...node,
    column: Number.isFinite(node.column) && node.column > 0 ? Math.floor(node.column) : 0,
  }));

  const columnCount = Math.max(1, ...nodes.map((node) => node.column + 1));
  const columns = Array.from({ length: columnCount }, (_, column) => nodes.filter((node) => node.column === column));
  const rowCount = Math.max(1, ...columns.map((column) => column.length));
  const position = new Map<string, { x: number; y: number }>();
  columns.forEach((column, columnIndex) =>
    column.forEach((node, rowIndex) =>
      position.set(node.id, { x: ((columnIndex + 0.5) / columnCount) * 100, y: ((rowIndex + 0.5) / column.length) * 100 }),
    ),
  );
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const name = (id: string) => byId.get(id)?.label ?? id;

  const failing = nodes.filter((node) => node.status === "critical" || node.status === "warn").sort((a, b) => compareSeverity(a.status, b.status));
  // The root cause is the failing service whose own dependencies are all fine.
  const isFailing = (id: string) => failing.some((node) => node.id === id);
  const root =
    failing.find((node) => !links.some((link) => link.from === node.id && isFailing(link.to))) ?? failing[0];
  const reach = root ? [...callersOf(root.id, links)].map(name) : [];
  const story = !root
    ? `All ${nodes.length} services healthy.`
    : `${root.label} is ${STATUS_LABEL[root.status].toLowerCase()}${reach.length ? `, affecting ${reach.join(", ")}` : ""}.`;

  const isLinked = (link: ServiceLink) => activeId !== null && (link.from === activeId || link.to === activeId);

  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={titleId}
      className={cx("pz-surface pz-widget pz-map", className)}
      data-paused={isPaused || !isOnScreen ? "" : undefined}
      data-focus={activeId ? "" : undefined}
    >
      <div className="pz-widget__head">
        <Heading id={titleId} className="pz-widget__title">
          {title}
        </Heading>
        <StatusGlyph status={worstStatus(nodes.map((node) => node.status))} isLabelShown />
      </div>
      <p className="pz-map__story">{story}</p>
      <div className="pz-map__canvas" style={{ "--pz-map-height": `${rowCount * ROW_HEIGHT}px`, "--pz-map-columns": columnCount } as CSSProperties}>
        <svg className="pz-map__links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {links.map((link, index) => {
            const start = position.get(link.from);
            const end = position.get(link.to);
            if (!start || !end) return null;
            const bend = (start.x + end.x) / 2;
            const status = byId.get(link.to)?.status ?? "unknown";
            return (
              <g
                key={`${link.from}-${link.to}`}
                className="pz-map__link"
                data-status={status}
                data-active={isLinked(link) ? "" : undefined}
                style={{ "--pz-index": index } as CSSProperties}
              >
                <path d={`M${start.x} ${start.y} C${bend} ${start.y}, ${bend} ${end.y}, ${end.x} ${end.y}`} className="pz-map__wire" />
                <path d={`M${start.x} ${start.y} C${bend} ${start.y}, ${bend} ${end.y}, ${end.x} ${end.y}`} className="pz-map__flow" />
              </g>
            );
          })}
        </svg>
        <ul className="pz-map__nodes">
          {nodes.map((node, index) => {
            const at = position.get(node.id) ?? { x: 50, y: 50 };
            const dependsOn = links.filter((link) => link.from === node.id).map((link) => name(link.to));
            const isNear =
              activeId === node.id || links.some((link) => isLinked(link) && (link.from === node.id || link.to === node.id));
            return (
              <li
                key={node.id}
                className="pz-map__node"
                data-status={node.status}
                data-near={isNear ? "" : undefined}
                tabIndex={0}
                onPointerEnter={() => setActiveId(node.id)}
                onPointerLeave={() => setActiveId(null)}
                onFocus={() => setActiveId(node.id)}
                onBlur={() => setActiveId(null)}
                style={{ insetInlineStart: `${at.x}%`, insetBlockStart: `${at.y}%`, "--pz-index": index } as CSSProperties}
              >
                <StatusGlyph status={node.status} />
                <span className="pz-map__label">{node.label}</span>
                {node.metric ? <span className="pz-map__metric">{node.metric}</span> : null}
                {dependsOn.length ? <span className="pz-sr">, calls {dependsOn.join(", ")}</span> : null}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
