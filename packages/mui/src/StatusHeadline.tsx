// Copied from packages/react/src/StatusHeadline.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useId, useRef } from "react";
import type { CSSProperties } from "react";

import { cx } from "./cx";
import { useIsOnScreen } from "./motion/useIsOnScreen";
import { compareSeverity, STATUS_LABEL, worstStatus } from "./monitoring/status";
import type { MonitorStatus } from "./monitoring/status";
import { StatusGlyph } from "./StatusGlyph";

export type HeadlineService = { id: string; name: string; status: MonitorStatus };

export type StatusHeadlineProps = {
  /** Every service being watched. The headline is written from these. */
  services: ReadonlyArray<HeadlineService>;
  /** Replaces the written headline, e.g. "Checkout is failing for card payments". */
  headline?: string;
  /** e.g. "Checked 20 seconds ago". */
  updatedText?: string;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
};

function writeHeadline(services: ReadonlyArray<HeadlineService>, overall: MonitorStatus): string {
  if (services.length === 0) return "Nothing is being monitored yet";
  const down = services.filter((service) => service.status === "critical");
  const degraded = services.filter((service) => service.status === "warn");
  if (overall === "ok") return "All systems operational";
  if (down.length === 1 && degraded.length === 0) return `${down[0].name} is down`;
  if (down.length > 0) return `${down.length + degraded.length} of ${services.length} services need attention`;
  if (degraded.length === 1) return `${degraded[0].name} is degraded`;
  if (degraded.length > 0) return `${degraded.length} of ${services.length} services degraded`;
  return "Some services are not reporting";
}

/** One line that tells the whole story: all fine, or what is broken, with a dot per service behind it. */
export function StatusHeadline({ services, headline, updatedText, headingLevel = 2, className }: StatusHeadlineProps) {
  const titleId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const isOnScreen = useIsOnScreen(ref);
  const overall = worstStatus(services.map((service) => service.status));
  const Heading = `h${headingLevel}` as const;
  const affected = services.filter((service) => service.status !== "ok").sort((a, b) => compareSeverity(a.status, b.status));

  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={titleId}
      className={cx("pz-headline", className)}
      data-status={overall}
      data-paused={isOnScreen ? undefined : ""}
    >
      <span className="pz-headline__sweep" aria-hidden="true" />
      <div className="pz-headline__main">
        <StatusGlyph status={overall} label={`Overall: ${STATUS_LABEL[overall]}`} />
        <div>
          <Heading id={titleId} className="pz-headline__title" aria-live="polite">
            {headline ?? writeHeadline(services, overall)}
          </Heading>
          {updatedText ? <p className="pz-widget__note">{updatedText}</p> : null}
        </div>
      </div>
      {affected.length > 0 ? (
        <ul className="pz-headline__affected" aria-label="Affected services">
          {affected.map((service) => (
            <li key={service.id}>
              <StatusGlyph status={service.status} isPulsing={false} />
              <span>{service.name}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {services.length > 0 ? (
        <ol className="pz-headline__dots" aria-hidden="true">
          {services.map((service, index) => (
            <li
              key={service.id}
              data-status={service.status}
              title={`${service.name}: ${STATUS_LABEL[service.status]}`}
              style={{ "--pz-index": index } as CSSProperties}
            />
          ))}
        </ol>
      ) : null}
    </div>
  );
}
