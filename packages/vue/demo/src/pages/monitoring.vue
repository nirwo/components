<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";

import AlertFeed from "../../../src/AlertFeed.vue";
import Button from "../../../src/Button.vue";
import HealthTile from "../../../src/HealthTile.vue";
import IncidentTimeline from "../../../src/IncidentTimeline.vue";
import MetricGauge from "../../../src/MetricGauge.vue";
import ResourceMeters from "../../../src/ResourceMeters.vue";
import ServiceMap from "../../../src/ServiceMap.vue";
import StatusGlyph from "../../../src/StatusGlyph.vue";
import StatusHeadline from "../../../src/StatusHeadline.vue";
import TimeSeries from "../../../src/TimeSeries.vue";

import type * as Monitoring from "../../../src/types/monitoring";

// The same story as the React gallery: the payments provider starts failing, and checkout goes with it.
const HOSTILE = "<img src=x onerror=alert(1)>";
const TICK_MS = 2_000;
const WAVE = [0, 3, 5, 2, -2, -4, -1, 4, 6, 1];
const SERVICE_NAMES: ReadonlyArray<[string, string]> = [
  ["web", "Web app"], ["mobile", "Mobile API"], ["gateway", "API gateway"], ["auth", "Auth"],
  ["catalog", "Catalog"], ["checkout", "Checkout"], ["search", "Search"], ["payments", "Payments provider"],
  ["db", "Primary database"], ["cache", "Cache"], ["queue", "Job queue"], ["cdn", `CDN ${HOSTILE}`],
];
const NAME = Object.fromEntries(SERVICE_NAMES) as Record<string, string>;
const BROKEN: Record<string, Monitoring.MonitorStatus> = { checkout: "critical", search: "warn", payments: "critical", queue: "warn" };
const MAP_LAYOUT: ReadonlyArray<[string, number]> = [
  ["web", 0], ["mobile", 0], ["gateway", 1], ["auth", 2], ["catalog", 2], ["checkout", 2], ["db", 3], ["payments", 3],
];
const MAP_LINKS: Monitoring.ServiceLink[] = [
  { from: "web", to: "gateway" }, { from: "mobile", to: "gateway" }, { from: "gateway", to: "auth" },
  { from: "gateway", to: "catalog" }, { from: "gateway", to: "checkout" }, { from: "auth", to: "db" },
  { from: "catalog", to: "db" }, { from: "checkout", to: "db" }, { from: "checkout", to: "payments" },
];
const LATENCY_SHAPE = [182, 176, 190, 185, 171, 168, 179, 194, 188, 201, 196, 187, 180, 176, 183, 192, 205, 199, 188, 181, 178, 186, 193, 189];
const LATENCY_SPIKE = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40, 160, 280, 340, 390, 360, 310, 290, 330, 350, 320];
const LAST_WEEK = [170, 172, 181, 179, 168, 165, 171, 183, 180, 188, 185, 181, 175, 172, 176, 181, 190, 187, 182, 176, 174, 179, 184, 180];
const EARLIER_INCIDENTS: Monitoring.TimelineIncident[] = [
  { id: "dns", title: "DNS resolution slow in eu-west", status: "warn", startMinutes: 3 * 60 + 10, endMinutes: 3 * 60 + 52 },
  { id: "deploy", title: "Bad deploy rolled back", status: "critical", startMinutes: 9 * 60 + 25, endMinutes: 9 * 60 + 41 },
];
const QUIET_ALERTS: Monitoring.MonitorAlert[] = [
  { id: "disk", severity: "warn", title: "Disk 81% full on db-replica-2", source: "Primary database · eu-west-1", timeText: "12 min ago" },
  { id: "cert", severity: "info", title: `TLS certificate renews in 14 days ${HOSTILE}`, source: "CDN", timeText: "1 h ago", isAcknowledged: true },
];
const INCIDENT_ALERTS: Monitoring.MonitorAlert[] = [
  { id: "pay-5xx", severity: "critical", title: "Payments provider returning 503 on 38% of requests", source: "Payments provider · upstream", timeText: "just now" },
  { id: "checkout-err", severity: "critical", title: "Checkout error rate 21%, limit 2%", source: "Checkout · eu-west-1", timeText: "1 min ago" },
  { id: "queue-lag", severity: "warn", title: "Job queue lag 4 min and rising", source: "Job queue · workers", timeText: "2 min ago" },
];

const tick = ref(0);
const isIncident = ref(false);
const isBadData = ref(false);
const isMapPaused = ref(false);
const acknowledged = ref<ReadonlySet<string>>(new Set());
const lastEvent = ref("none");
let ticker: ReturnType<typeof setInterval> | undefined;
onMounted(() => {
  ticker = setInterval(() => (tick.value += 1), TICK_MS);
});
onBeforeUnmount(() => clearInterval(ticker));

const wave = computed(() => WAVE[tick.value % WAVE.length]);
const statusOf = (id: string): Monitoring.MonitorStatus => (isIncident.value ? (BROKEN[id] ?? "ok") : "ok");
const services = computed(() => SERVICE_NAMES.map(([id, name]) => ({ id, name, status: statusOf(id) })));
const freeMemory = computed(() => {
  if (isBadData.value) return Number.NaN;
  return isIncident.value ? 9 + wave.value / 2 : 38 + wave.value;
});
const oneDecimal = (value: number) => value.toFixed(1);
const compact = (value: number) => (value >= 1000 ? `${Math.round(value / 100) / 10}k` : String(Math.round(value * 10) / 10));

function toggleIncident() {
  isIncident.value = !isIncident.value;
  acknowledged.value = new Set();
}

const latency = computed<Monitoring.TimeSeriesPoint[]>(() => {
  if (isBadData.value) return [{ label: "14:50", value: Number.NaN }, { label: "14:55", value: 182 }];
  return LATENCY_SHAPE.map((base, index) => {
    const minutes = 13 * 60 + index * 5;
    const wobble = ((index * 7 + tick.value * 3) % 11) - 5;
    return {
      label: `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`,
      value: base + wobble + (isIncident.value ? LATENCY_SPIKE[index] : 0),
    };
  });
});

const lines = computed<Monitoring.ResourceLine[]>(() => [
  { id: "disk", label: "Database disk", used: 81 + (isIncident.value ? 3 : 0), capacity: 100, unit: "TB" },
  { id: "conn", label: "Connections", used: isIncident.value ? 1880 : 940 + wave.value * 10, capacity: 2000 },
  { id: "queue", label: "Queue depth", used: isIncident.value ? 46_000 : 6_200, capacity: isBadData.value ? 0 : 50_000 },
  { id: "bandwidth", label: "Egress", used: isBadData.value ? Number.NaN : 3.1 + wave.value / 10, capacity: 10, unit: "Gbps" },
]);

const mapNodes = computed<Monitoring.ServiceNode[]>(() =>
  MAP_LAYOUT.map(([id, column]) => {
    let metric = `${18 + ((id.length * 7 + tick.value) % 30)} ms`;
    if (isIncident.value && id === "payments") metric = "503s";
    if (isIncident.value && id === "checkout") metric = "21% errors";
    return { id, column, label: NAME[id], status: statusOf(id), metric };
  }),
);

const incidents = computed<Monitoring.TimelineIncident[]>(() => {
  const now: Monitoring.TimelineIncident[] = isIncident.value
    ? [{ id: "payments", title: "Card payments failing", status: "critical", startMinutes: 14 * 60 + 5 }]
    : [];
  const bad: Monitoring.TimelineIncident[] = isBadData.value
    ? [{ id: "nan", title: "Bad times", status: "warn", startMinutes: Number.NaN }]
    : [];
  return [...EARLIER_INCIDENTS, ...now, ...bad];
});

const alerts = computed(() =>
  [...(isIncident.value ? INCIDENT_ALERTS : []), ...QUIET_ALERTS].map((alert) =>
    acknowledged.value.has(alert.id) ? { ...alert, isAcknowledged: true } : alert,
  ),
);

function acknowledge(id: string) {
  lastEvent.value = `acknowledge ${id}`;
  acknowledged.value = new Set(acknowledged.value).add(id);
}
</script>

<template>
  <div class="mon-row">
    <Button id="incident-toggle" :variant="isIncident ? 'primary' : 'danger'" @click="toggleIncident">
      {{ isIncident ? "Resolve the incident" : "Break the payments provider" }}
    </Button>
    <Button id="bad-data-toggle" variant="quiet" size="sm" @click="isBadData = !isBadData">Bad data: {{ isBadData ? "on" : "off" }}</Button>
    <StatusGlyph :status="isIncident ? 'critical' : 'ok'" is-label-shown :label="isIncident ? 'Incident running' : 'All quiet'" />
  </div>
  <section>
    <h2>StatusGlyph</h2>
    <div class="mon-row">
      <StatusGlyph status="ok" is-label-shown />
      <StatusGlyph status="warn" is-label-shown />
      <StatusGlyph status="critical" is-label-shown />
      <StatusGlyph status="unknown" is-label-shown />
      <StatusGlyph status="critical" :is-pulsing="false" label="Down, not pulsing" />
    </div>
  </section>
  <section>
    <h2>StatusHeadline</h2>
    <StatusHeadline :services="services" :updated-text="`Checked ${2 + (tick % 5) * 3} seconds ago`" :heading-level="3" />
    <StatusHeadline id="headline-empty" :services="[]" :heading-level="3" />
  </section>
  <section>
    <h2>HealthTile</h2>
    <div class="mon-grid">
      <HealthTile
        name="Checkout"
        :value="isIncident ? 21.4 + wave / 10 : 0.3 + Math.abs(wave) / 20"
        :format="oneDecimal"
        unit="% errors"
        :thresholds="{ warn: 1, critical: 2 }"
        :history="isIncident ? [0.3, 0.4, 0.3, 0.5, 2.8, 9.6, 15.2, 18.9, 21.4] : [0.3, 0.4, 0.3, 0.5, 0.4, 0.3, 0.2, 0.4, 0.3]"
        :note="isIncident ? 'Card payments failing since 14:05' : '1,204 orders in the last hour'"
      />
      <HealthTile
        name="Search"
        :value="isIncident ? 640 + wave * 8 : 92 + wave"
        unit="ms p95"
        :thresholds="{ warn: 300, critical: 900 }"
        :history="isIncident ? [90, 94, 101, 180, 320, 480, 560, 610, 640] : [88, 92, 90, 95, 91, 89, 94, 93, 92]"
        note="Queries per second 2.3k"
      />
      <HealthTile
        name="Auth"
        :value="isBadData ? Number.POSITIVE_INFINITY : 42 + wave"
        unit="ms p95"
        :thresholds="{ warn: 150, critical: 400 }"
        :history="isBadData ? [Number.NaN, 44] : [44, 41, 45, 43, 40, 42, 46, 43, 42 + wave]"
        note="Sign-ins 312 a minute"
      />
      <HealthTile name="Edge cache" :value="null" status="unknown" note="Agent stopped reporting at 14:51" />
    </div>
  </section>
  <section>
    <h2>TimeSeries</h2>
    <TimeSeries
      title="Checkout latency, p95"
      :points="latency"
      :baseline="LAST_WEEK"
      baseline-label="Same time last week"
      :limit="300"
      limit-label="SLO"
      unit="ms"
      :step-minutes="5"
    />
  </section>
  <section>
    <h2>MetricGauge</h2>
    <div class="mon-grid">
      <MetricGauge label="CPU" :value="isIncident ? 88 + wave : 46 + wave * 2" unit="%" :thresholds="{ warn: 70, critical: 90 }" note="32 cores" />
      <MetricGauge
        label="Free memory"
        :value="freeMemory"
        unit="GB"
        :max="64"
        :thresholds="{ warn: 16, critical: 8, direction: 'below' }"
        note="of 64 GB"
      />
    </div>
  </section>
  <section>
    <h2>ResourceMeters</h2>
    <ResourceMeters title="Cluster capacity" is-sorted-by-use :lines="lines" :format="compact" />
  </section>
  <section>
    <h2>ServiceMap (is-paused: {{ isMapPaused }})</h2>
    <ServiceMap title="Request path" :nodes="mapNodes" :links="MAP_LINKS" :is-paused="isMapPaused" />
    <div><Button id="map-pause" size="sm" variant="quiet" @click="isMapPaused = !isMapPaused">{{ isMapPaused ? "Play" : "Pause" }} the traffic</Button></div>
  </section>
  <section>
    <h2>IncidentTimeline</h2>
    <IncidentTimeline title="Today" :start-minutes="0" :end-minutes="14 * 60 + 55" :incidents="incidents" />
  </section>
  <section>
    <h2>AlertFeed (last event: {{ lastEvent }})</h2>
    <AlertFeed title="Alerts" :alerts="alerts" is-acknowledgeable @acknowledge="acknowledge" />
    <AlertFeed id="alerts-empty" title="Quiet feed" :alerts="[]" />
  </section>
</template>

<style>
/* Layout for this demo page only; none of it is part of Prism. */
.mon-row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; }
.mon-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }
</style>
