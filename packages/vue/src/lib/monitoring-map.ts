import { compareSeverity, STATUS_LABEL } from "./monitoring-status";

import type { ServiceLink, ServiceNode } from "../types/monitoring";

const PERCENT = 100;
const HALF = 0.5;

export interface MapLayout {
  nodes: ServiceNode[];
  columnCount: number;
  rowCount: number;
  /** Centre of each node in percent of the canvas. */
  position: Map<string, { x: number; y: number }>;
}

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

/** Columns left to right, nodes spread evenly down each. A bad column number becomes 0. */
export function layoutMap(rawNodes: ReadonlyArray<ServiceNode>): MapLayout {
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
      position.set(node.id, {
        x: ((columnIndex + HALF) / columnCount) * PERCENT,
        y: ((rowIndex + HALF) / column.length) * PERCENT,
      }),
    ),
  );
  return { nodes, columnCount, rowCount, position };
}

/** The summary line: all healthy, or the root cause and every service it takes down with it. */
export function mapStory(nodes: ReadonlyArray<ServiceNode>, links: ReadonlyArray<ServiceLink>, name: (id: string) => string): string {
  const failing = nodes
    .filter((node) => node.status === "critical" || node.status === "warn")
    .sort((a, b) => compareSeverity(a.status, b.status));
  // The root cause is the failing service whose own dependencies are all fine.
  const isFailing = (id: string) => failing.some((node) => node.id === id);
  const root = failing.find((node) => !links.some((link) => link.from === node.id && isFailing(link.to))) ?? failing[0];
  if (!root) return `All ${nodes.length} services healthy.`;
  const reach = [...callersOf(root.id, links)].map(name);
  return `${root.label} is ${STATUS_LABEL[root.status].toLowerCase()}${reach.length ? `, affecting ${reach.join(", ")}` : ""}.`;
}
