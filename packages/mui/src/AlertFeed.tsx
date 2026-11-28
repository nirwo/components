// Copied from packages/react/src/AlertFeed.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties } from "react";

import { Button } from "./Button";
import { cx } from "./cx";
import type { MonitorStatus } from "./monitoring/status";
import { StatusGlyph } from "./StatusGlyph";

export type AlertSeverity = "critical" | "warn" | "info";

export type MonitorAlert = {
  id: string;
  severity: AlertSeverity;
  title: string;
  /** Where it fired, e.g. "payments-api · eu-west-1". */
  source: string;
  /** e.g. "2 min ago". */
  timeText: string;
  isAcknowledged?: boolean;
};

export type AlertFeedProps = {
  title: string;
  /** Any order; the feed puts open alerts first, most severe on top. */
  alerts: ReadonlyArray<MonitorAlert>;
  /** Shows an Acknowledge button on each open alert. */
  onAcknowledge?: (id: string) => void;
  emptyText?: string;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
};

const SEVERITY_ORDER: Record<AlertSeverity, number> = { critical: 0, warn: 1, info: 2 };
const SEVERITY_STATUS: Record<AlertSeverity, MonitorStatus> = { critical: "critical", warn: "warn", info: "unknown" };
const SEVERITY_LABEL: Record<AlertSeverity, string> = { critical: "Critical", warn: "Warning", info: "Info" };

/** Alerts as they fire. Open ones come first, critical on top with a pulsing edge; new ones slide in. */
export function AlertFeed({
  title,
  alerts,
  onAcknowledge,
  emptyText = "No alerts. Everything is quiet.",
  headingLevel = 3,
  className,
}: AlertFeedProps) {
  const titleId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const [refocusAt, setRefocusAt] = useState<number | null>(null);
  const Heading = `h${headingLevel}` as const;
  const sorted = [...alerts].sort(
    (a, b) =>
      Number(Boolean(a.isAcknowledged)) - Number(Boolean(b.isAcknowledged)) ||
      SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity],
  );
  const open = alerts.filter((alert) => !alert.isAcknowledged);
  const counts = (["critical", "warn", "info"] as const).map((severity) => ({
    severity,
    count: open.filter((alert) => alert.severity === severity).length,
  }));
  // The acknowledged alert's button disappears, so focus moves to the next open alert's button, or the list.
  useEffect(() => {
    if (refocusAt === null) return;
    setRefocusAt(null);
    const buttons = [...(listRef.current?.querySelectorAll<HTMLButtonElement>(".pz-btn") ?? [])];
    (buttons[refocusAt] ?? buttons[refocusAt - 1] ?? listRef.current)?.focus();
  }, [refocusAt]);
  const acknowledge = (id: string, button: HTMLButtonElement) => {
    const buttons = [...(listRef.current?.querySelectorAll(".pz-btn") ?? [])];
    onAcknowledge?.(id);
    setRefocusAt(Math.max(0, buttons.indexOf(button)));
  };
  const openText = open.length === 0 ? "No open alerts" : `${open.length} open: ${counts.filter((c) => c.count).map((c) => `${c.count} ${SEVERITY_LABEL[c.severity].toLowerCase()}`).join(", ")}`;

  return (
    <div role="group" aria-labelledby={titleId} className={cx("pz-surface pz-widget pz-alerts", className)}>
      <div className="pz-widget__head">
        <Heading id={titleId} className="pz-widget__title">
          {title}
        </Heading>
        <ul className="pz-alerts__counts" aria-hidden="true">
          {counts.map(({ severity, count }) => (
            <li key={severity} data-severity={severity} data-zero={count === 0 ? "" : undefined}>
              <StatusGlyph status={SEVERITY_STATUS[severity]} isPulsing={false} />
              {count}
            </li>
          ))}
        </ul>
      </div>
      <p className="pz-sr" aria-live="polite" aria-atomic="true">
        {openText}
      </p>
      {sorted.length === 0 ? <p className="pz-widget__empty">{emptyText}</p> : null}
      <ul ref={listRef} className="pz-alerts__list" tabIndex={-1} aria-label="Alerts, open first">
        {sorted.map((alert, index) => (
          <li
            key={alert.id}
            className="pz-alerts__item"
            data-severity={alert.severity}
            data-acknowledged={alert.isAcknowledged ? "" : undefined}
            style={{ "--pz-index": index } as CSSProperties}
          >
            <StatusGlyph
              status={SEVERITY_STATUS[alert.severity]}
              label={SEVERITY_LABEL[alert.severity]}
              isPulsing={alert.severity === "critical" && !alert.isAcknowledged}
            />
            <div className="pz-alerts__body">
              <p className="pz-alerts__title">{alert.title}</p>
              <p className="pz-widget__note">
                {alert.source} · {alert.timeText}
                {alert.isAcknowledged ? " · Acknowledged" : ""}
              </p>
            </div>
            {onAcknowledge && !alert.isAcknowledged ? (
              <Button variant="quiet" size="sm" onClick={(event) => acknowledge(alert.id, event.currentTarget)} aria-label={`Acknowledge: ${alert.title}`}>
                Acknowledge
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
