import type { BarChartItem, DataTableColumn, DonutSegment, KeyValueItem, TimelineItem } from "@prism/react";

const thousands = new Intl.NumberFormat("en-US");

export const formatCount = (value: number) => thousands.format(value);

export type Episode = {
  id: string;
  number: number;
  title: string;
  guest: string;
  published: string;
  publishedLabel: string;
  listens: number;
  completion: number;
};

export const EPISODES: ReadonlyArray<Episode> = [
  { id: "e48", number: 48, title: "Pricing a show nobody asked for", guest: "Amara Okafor", published: "2026-11-19", publishedLabel: "19 Nov", listens: 4210, completion: 71 },
  { id: "e47", number: 47, title: "What a two-person edit really costs", guest: "Jonas Lindqvist", published: "2026-11-12", publishedLabel: "12 Nov", listens: 6890, completion: 64 },
  { id: "e46", number: 46, title: "Cold opens that earn the next minute", guest: "Mei Tanaka", published: "2026-11-05", publishedLabel: "5 Nov", listens: 9340, completion: 78 },
  { id: "e45", number: 45, title: "Recording in a room that fights back", guest: "Rafael Souza", published: "2026-10-29", publishedLabel: "29 Oct", listens: 5120, completion: 58 },
  { id: "e44", number: 44, title: "Listener mail, the long edition", guest: "Priya Nair", published: "2026-10-22", publishedLabel: "22 Oct", listens: 7760, completion: 82 },
];

export const EPISODE_COLUMNS: ReadonlyArray<DataTableColumn<Episode>> = [
  { id: "number", header: "No.", cell: (episode) => episode.number, sortValue: (episode) => episode.number, isNumeric: true },
  { id: "title", header: "Episode", cell: (episode) => episode.title, sortValue: (episode) => episode.title, isRowHeader: true },
  { id: "guest", header: "Guest", cell: (episode) => episode.guest, sortValue: (episode) => episode.guest },
  {
    id: "published",
    header: "Published",
    cell: (episode) => <time dateTime={episode.published}>{episode.publishedLabel}</time>,
    sortValue: (episode) => episode.published,
  },
  {
    id: "listens",
    header: "Listens",
    cell: (episode) => formatCount(episode.listens),
    sortValue: (episode) => episode.listens,
    isNumeric: true,
  },
  {
    id: "completion",
    header: "Finished",
    cell: (episode) => `${episode.completion}%`,
    sortValue: (episode) => episode.completion,
    isNumeric: true,
  },
];

export const WEEKLY_LISTENS: ReadonlyArray<BarChartItem> = [
  { label: "Mon", value: 1840 },
  { label: "Tue", value: 2310 },
  { label: "Wed", value: 1990 },
  { label: "Thu", value: 3420 },
  { label: "Fri", value: 2760 },
  { label: "Sat", value: 1480 },
  { label: "Sun", value: 920, isCurrent: true },
];

export const LISTENING_APPS: ReadonlyArray<DonutSegment> = [
  { label: "Tideline player", value: 18400 },
  { label: "Phone podcast apps", value: 14900 },
  { label: "Smart speakers", value: 6200 },
  { label: "Web embeds", value: 3700 },
];

export const DAILY_LISTENS = [820, 910, 880, 1040, 1010, 1190, 1150, 1320, 1280, 1460, 1390, 1580, 1710, 1840];

export const EPISODE_HISTORY: ReadonlyArray<TimelineItem> = [
  {
    id: "review",
    title: "Sent to the guest for review",
    date: "Today, 09:12",
    dateTime: "2026-11-27T09:12",
    description: "Amara has until Monday to ask for changes.",
    isCurrent: true,
  },
  {
    id: "master",
    title: "Mastered and levelled",
    date: "25 November",
    dateTime: "2026-11-25",
    description: "Loudness set to match the rest of the season.",
  },
  { id: "edit", title: "Edit finished at 41 minutes", date: "24 November", dateTime: "2026-11-24" },
  {
    id: "record",
    title: "Recorded with two tracks",
    date: "20 November",
    dateTime: "2026-11-20",
    description: "54 minutes of tape, one retake of the intro.",
  },
];

export const INITIAL_TOPICS = ["Pricing", "Small teams", "Listener mail", "Sound design", "Interviews"];

export const EPISODE_DETAILS: ReadonlyArray<KeyValueItem> = [
  { label: "Title", value: "Pricing a show nobody asked for" },
  { label: "Guest", value: "Amara Okafor" },
  { label: "Length", value: "41 minutes" },
  { label: "Plan", value: "Studio, billed yearly" },
  { label: "Feed address", value: "tideline.example/shows/the-long-edit/feed.xml" },
  { label: "Sponsor", value: "" },
];

export const EMBED_SNIPPET = `<iframe
  src="https://tideline.example/embed/the-long-edit/48?theme=auto&autoplay=false"
  title="The Long Edit, episode 48"
  width="100%"
  height="180"
  loading="lazy"
></iframe>`;

export const RAW_LEVELS = [18, 42, 96, 30, 12, 64, 100, 22, 8, 38, 88, 16, 54, 92, 14, 28, 76, 10, 46, 98, 20, 34, 70, 12];
export const MASTERED_LEVELS = [52, 64, 78, 58, 48, 70, 80, 54, 46, 62, 76, 50, 66, 78, 50, 56, 72, 48, 64, 80, 54, 60, 72, 50];
