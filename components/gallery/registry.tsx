"use client";

import type { ReactNode } from "react";
import { EndpointPulse } from "@/components/ai/EndpointPulse";
import { LatencySpread } from "@/components/ai/LatencySpread";
import { LogRibbon } from "@/components/ai/LogRibbon";
import { PromptBench } from "@/components/ai/PromptBench";
import { ReleaseTrack } from "@/components/ai/ReleaseTrack";
import { ShellPane } from "@/components/ai/ShellPane";
import { ThrottleDial } from "@/components/ai/ThrottleDial";
import { TokenBudget } from "@/components/ai/TokenBudget";
import { FunnelSteps } from "@/components/analytics/FunnelSteps";
import { GoalRings } from "@/components/analytics/GoalRings";
import { NpsArc } from "@/components/analytics/NpsArc";
import { PageRank } from "@/components/analytics/PageRank";
import { RetentionGrid } from "@/components/analytics/RetentionGrid";
import { RevenueSpark } from "@/components/analytics/RevenueSpark";
import { SourceSplit } from "@/components/analytics/SourceSplit";
import { VisitorPulse } from "@/components/analytics/VisitorPulse";
import { CellBattery } from "@/components/charts/CellBattery";
import { CountdownBlock } from "@/components/charts/CountdownBlock";
import { DayRing } from "@/components/charts/DayRing";
import { LiquidGauge } from "@/components/charts/LiquidGauge";
import { MilestoneRail } from "@/components/charts/MilestoneRail";
import { PetalChart } from "@/components/charts/PetalChart";
import { TickGauge } from "@/components/charts/TickGauge";
import { UsageStack } from "@/components/charts/UsageStack";
import { ClimateKnob } from "@/components/controls/ClimateKnob";
import { DualRange } from "@/components/controls/DualRange";
import { FieldSliders } from "@/components/controls/FieldSliders";
import { PillSwitch } from "@/components/controls/PillSwitch";
import { RatioFrame } from "@/components/controls/RatioFrame";
import { RotationDial } from "@/components/controls/RotationDial";
import { SegmentedBar } from "@/components/controls/SegmentedBar";
import { SwatchPicker } from "@/components/controls/SwatchPicker";
import { CorridorStatus } from "@/components/maritime/CorridorStatus";
import { GpsJamming } from "@/components/maritime/GpsJamming";
import { RadarSweep } from "@/components/maritime/RadarSweep";
import { SignalSpectrum } from "@/components/maritime/SignalSpectrum";
import { ThreatMeter } from "@/components/maritime/ThreatMeter";
import { VesselWatch } from "@/components/maritime/VesselWatch";
import { ActivityFeed } from "@/components/social/ActivityFeed";
import { PointsRail } from "@/components/social/PointsRail";
import { PresenceRow } from "@/components/social/PresenceRow";
import { ProfilePlaque } from "@/components/social/ProfilePlaque";
import { RankBoard } from "@/components/social/RankBoard";
import { ReactionStrip } from "@/components/social/ReactionStrip";
import { RequestList } from "@/components/social/RequestList";
import { StreakCalendar } from "@/components/social/StreakCalendar";
import { DeleteDialog } from "@/components/states/DeleteDialog";
import { EmptyInbox } from "@/components/states/EmptyInbox";
import { NoticeStack } from "@/components/states/NoticeStack";
import { PaymentSeal } from "@/components/states/PaymentSeal";
import { PromoBanner } from "@/components/states/PromoBanner";
import { RetryPanel } from "@/components/states/RetryPanel";
import { StatusToast } from "@/components/states/StatusToast";
import { UploadQueue } from "@/components/states/UploadQueue";
import type { CatalogSlug } from "@/lib/catalog";

export const demos: Record<CatalogSlug, () => ReactNode> = {
  "vessel-watch": () => <VesselWatch />,
  "gps-jamming": () => <GpsJamming />,
  "threat-meter": () => <ThreatMeter />,
  "radar-sweep": () => <RadarSweep />,
  "signal-spectrum": () => <SignalSpectrum />,
  "corridor-status": () => <CorridorStatus />,
  "token-budget": () => <TokenBudget />,
  "endpoint-pulse": () => <EndpointPulse />,
  "log-ribbon": () => <LogRibbon />,
  "shell-pane": () => <ShellPane />,
  "release-track": () => <ReleaseTrack />,
  "prompt-bench": () => <PromptBench />,
  "throttle-dial": () => <ThrottleDial />,
  "latency-spread": () => <LatencySpread />,
  "revenue-spark": () => <RevenueSpark />,
  "visitor-pulse": () => <VisitorPulse />,
  "funnel-steps": () => <FunnelSteps />,
  "goal-rings": () => <GoalRings />,
  "retention-grid": () => <RetentionGrid />,
  "source-split": () => <SourceSplit />,
  "page-rank": () => <PageRank />,
  "nps-arc": () => <NpsArc />,
  "usage-stack": () => <UsageStack />,
  "petal-chart": () => <PetalChart />,
  "liquid-gauge": () => <LiquidGauge />,
  "countdown-block": () => <CountdownBlock />,
  "day-ring": () => <DayRing />,
  "cell-battery": () => <CellBattery />,
  "milestone-rail": () => <MilestoneRail />,
  "tick-gauge": () => <TickGauge />,
  "field-sliders": () => <FieldSliders />,
  "rotation-dial": () => <RotationDial />,
  "ratio-frame": () => <RatioFrame />,
  "pill-switch": () => <PillSwitch />,
  "dual-range": () => <DualRange />,
  "climate-knob": () => <ClimateKnob />,
  "segmented-bar": () => <SegmentedBar />,
  "swatch-picker": () => <SwatchPicker />,
  "notice-stack": () => <NoticeStack />,
  "status-toast": () => <StatusToast />,
  "promo-banner": () => <PromoBanner />,
  "upload-queue": () => <UploadQueue />,
  "payment-seal": () => <PaymentSeal />,
  "retry-panel": () => <RetryPanel />,
  "empty-inbox": () => <EmptyInbox />,
  "delete-dialog": () => <DeleteDialog />,
  "rank-board": () => <RankBoard />,
  "request-list": () => <RequestList />,
  "profile-plaque": () => <ProfilePlaque />,
  "points-rail": () => <PointsRail />,
  "activity-feed": () => <ActivityFeed />,
  "streak-calendar": () => <StreakCalendar />,
  "presence-row": () => <PresenceRow />,
  "reaction-strip": () => <ReactionStrip />,
};
