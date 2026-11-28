/** Heading levels a widget title can take. */
export type WidgetHeadingLevel = 2 | 3 | 4 | 5 | 6;

export type UptimeDayState = "ok" | "degraded" | "down";

export interface UptimeService {
  id: string;
  name: string;
  /** One state per day, oldest first. */
  days: ReadonlyArray<UptimeDayState>;
}

export interface PlanUsageLine {
  id: string;
  label: string;
  used: number;
  limit: number;
  /** Shown after the numbers, e.g. "GB". */
  unit?: string;
}

export interface StackNotification {
  id: string;
  title: string;
  body?: string;
  /** Time as shown, e.g. "12 min ago". */
  time: string;
  /** Machine-readable time for the same moment. */
  dateTime?: string;
  isUnread: boolean;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  score: number;
  /** Places gained since the last ranking. Negative means places lost, 0 means no change. */
  movement: number;
  /** Marks the row that belongs to the person looking at the board. */
  isViewer?: boolean;
}

export interface RevenueRange {
  value: string;
  /** Names the period, e.g. "30 days". Used on the switch and in "the previous 30 days". */
  label: string;
  amount: number;
  /** Total for the period before this one. 0 means there is nothing to compare with. */
  previousAmount: number;
  /** Readings across the period, oldest first. */
  series: ReadonlyArray<number>;
}

export interface ActivityEvent {
  id: string;
  /** Who did it. */
  actor: string;
  /** What they did, written to follow the name, e.g. "uploaded the raw recording for". */
  action: string;
  /** The thing it was done to, e.g. "Episode 48". */
  target?: string;
  /** ISO 8601 timestamp. */
  at: string;
}

export interface GoalRing {
  id: string;
  label: string;
  value: number;
  target: number;
  /** Shown after the numbers, e.g. "episodes". */
  unit?: string;
}

export interface HeatmapDay {
  /** Calendar date as YYYY-MM-DD. */
  date: string;
  value: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  /** Time as shown, e.g. "14:02". */
  time?: string;
}
