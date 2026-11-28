"use client";

import { useEffect, useState } from "react";

import {
  AlertFeed,
  Button,
  HealthTile,
  IncidentTimeline,
  MetricGauge,
  ResourceMeters,
  ServiceMap,
  StatusGlyph,
  StatusHeadline,
  TimeSeries,
} from "@prism/react";
import type { MonitorAlert } from "@prism/react";

import { DemoBlock } from "./DemoBlock";
import {
  INCIDENT_ALERTS,
  incidentsFor,
  LATENCY_LAST_WEEK,
  latencyPoints,
  MAP_LAYOUT,
  MAP_LINKS,
  QUIET_ALERTS,
  SERVICE_NAMES,
  statusesFor,
} from "./monitoring-data";

import "./monitoring.css";

const TICK_MS = 2_000;
const NAME = Object.fromEntries(SERVICE_NAMES) as Record<string, string>;
const WAVE = [0, 3, 5, 2, -2, -4, -1, 4, 6, 1];

/** A clock that ticks every two seconds, so every reading in the demo keeps moving. */
function useTick(): number {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick((previous) => previous + 1), TICK_MS);
    return () => clearInterval(timer);
  }, []);
  return tick;
}

/** Showcase for the monitoring group. One switch breaks the payments provider, and every panel tells that story. */
export function MonitoringDemo() {
  const tick = useTick();
  const [isIncident, setIsIncident] = useState(false);
  const [isMapPaused, setIsMapPaused] = useState(false);
  const [acknowledged, setAcknowledged] = useState<ReadonlySet<string>>(new Set());
  const wave = WAVE[tick % WAVE.length];
  const statuses = statusesFor(isIncident);
  const services = SERVICE_NAMES.map(([id, name]) => ({ id, name, status: statuses[id] }));
  const alerts: MonitorAlert[] = [...(isIncident ? INCIDENT_ALERTS : []), ...QUIET_ALERTS].map((alert) =>
    acknowledged.has(alert.id) ? { ...alert, isAcknowledged: true } : alert,
  );

  const toggle = () => {
    setIsIncident((previous) => !previous);
    setAcknowledged(new Set());
  };

  return (
    <>
      <div className="pzd-monitor__controls">
        <Button variant={isIncident ? "primary" : "danger"} onClick={toggle}>
          {isIncident ? "Resolve the incident" : "Break the payments provider"}
        </Button>
        <span className="pzd-monitor__hint">
          <StatusGlyph status={isIncident ? "critical" : "ok"} isLabelShown label={isIncident ? "Incident running" : "All quiet"} />
          Every panel below reacts to this one switch.
        </span>
      </div>

      <DemoBlock
        title="StatusHeadline"
        note="The whole story in one line: all fine, or what is broken. A dot per service sits behind it."
        isWide
      >
        <StatusHeadline services={services} updatedText={`Checked ${2 + (tick % 5) * 3} seconds ago`} headingLevel={4} />
      </DemoBlock>

      <DemoBlock title="HealthTile" note="One service at a glance: state as shape and colour, one figure and its recent trend." isWide>
        <div className="pzd-monitor__tiles">
          <HealthTile
            name="Checkout"
            value={isIncident ? 21.4 + wave / 10 : 0.3 + Math.abs(wave) / 20}
            format={(value) => value.toFixed(1)}
            unit="% errors"
            thresholds={{ warn: 1, critical: 2 }}
            history={isIncident ? [0.3, 0.4, 0.3, 0.5, 2.8, 9.6, 15.2, 18.9, 21.4] : [0.3, 0.4, 0.3, 0.5, 0.4, 0.3, 0.2, 0.4, 0.3]}
            note={isIncident ? "Card payments failing since 14:05" : "1,204 orders in the last hour"}
            headingLevel={4}
          />
          <HealthTile
            name="Search"
            value={isIncident ? 640 + wave * 8 : 92 + wave}
            unit="ms p95"
            thresholds={{ warn: 300, critical: 900 }}
            history={isIncident ? [90, 94, 101, 180, 320, 480, 560, 610, 640] : [88, 92, 90, 95, 91, 89, 94, 93, 92]}
            note="Queries per second 2.3k"
            headingLevel={4}
          />
          <HealthTile
            name="Auth"
            value={42 + wave}
            unit="ms p95"
            thresholds={{ warn: 150, critical: 400 }}
            history={[44, 41, 45, 43, 40, 42, 46, 43, 42 + wave]}
            note="Sign-ins 312 a minute"
            headingLevel={4}
          />
          <HealthTile name="Edge cache" value={null} status="unknown" note="Agent stopped reporting at 14:51" headingLevel={4} />
        </div>
      </DemoBlock>

      <DemoBlock title="TimeSeries" note="The line draws in, crossings of the limit are shaded, and the summary says how long. Point or use the arrow keys to read it." isWide>
        <TimeSeries
          title="Checkout latency, p95"
          points={latencyPoints(isIncident, tick)}
          baseline={LATENCY_LAST_WEEK}
          baselineLabel="Same time last week"
          limit={300}
          limitLabel="SLO"
          unit="ms"
          stepMinutes={5}
          headingLevel={4}
        />
      </DemoBlock>

      <DemoBlock title="MetricGauge" note="A dial with its warning and danger bands. The needle swings to each new reading.">
        <div className="pzd-monitor__gauges">
          <MetricGauge
            label="CPU"
            value={isIncident ? 88 + wave : 46 + wave * 2}
            unit="%"
            thresholds={{ warn: 70, critical: 90 }}
            note="32 cores"
          />
          <MetricGauge
            label="Free memory"
            value={isIncident ? 9 + wave / 2 : 38 + wave}
            unit="GB"
            max={64}
            thresholds={{ warn: 16, critical: 8, direction: "below" }}
            note="of 64 GB"
          />
        </div>
      </DemoBlock>

      <DemoBlock title="ResourceMeters" note="How full each resource is against its limits, fullest first. A bar in danger crawls.">
        <ResourceMeters
          title="Cluster capacity"
          isSortedByUse
          lines={[
            { id: "disk", label: "Database disk", used: 81 + (isIncident ? 3 : 0), capacity: 100, unit: "TB" },
            { id: "conn", label: "Connections", used: isIncident ? 1880 : 940 + wave * 10, capacity: 2000 },
            { id: "queue", label: "Queue depth", used: isIncident ? 46_000 : 6_200, capacity: 50_000 },
            { id: "bandwidth", label: "Egress", used: 3.1 + wave / 10, capacity: 10, unit: "Gbps" },
          ]}
          format={(value) => (value >= 1000 ? `${Math.round(value / 100) / 10}k` : String(Math.round(value * 10) / 10))}
          headingLevel={4}
        />
      </DemoBlock>

      <DemoBlock title="ServiceMap" note="Who calls whom, with traffic flowing along each line. Trouble turns its lines red and the summary names who it takes down. Point at a node to trace it." isWide>
        <ServiceMap
          title="Request path"
          nodes={MAP_LAYOUT.map(({ id, column }) => ({
            id,
            column,
            label: NAME[id],
            status: statuses[id],
            metric:
              id === "payments" && isIncident ? "503s" : id === "checkout" && isIncident ? "21% errors" : `${18 + ((id.length * 7 + tick) % 30)} ms`,
          }))}
          links={MAP_LINKS}
          isPaused={isMapPaused}
          headingLevel={4}
        />
        <Button variant="quiet" className="pzd-monitor__pause" onClick={() => setIsMapPaused((previous) => !previous)}>
          {isMapPaused ? "Resume traffic" : "Pause traffic"}
        </Button>
      </DemoBlock>

      <DemoBlock title="IncidentTimeline" note="Today on one track. Incidents are numbered and listed; one still going on pulses at the now end.">
        <IncidentTimeline
          title="Today"
          startMinutes={0}
          endMinutes={14 * 60 + 55}
          incidents={incidentsFor(isIncident)}
          headingLevel={4}
        />
      </DemoBlock>

      <DemoBlock title="AlertFeed" note="Open alerts first, critical on top with a pulsing edge. New ones slide in; acknowledge to quiet them.">
        <AlertFeed
          title="Alerts"
          alerts={alerts}
          onAcknowledge={(id) => setAcknowledged((previous) => new Set(previous).add(id))}
          headingLevel={4}
        />
      </DemoBlock>
    </>
  );
}
