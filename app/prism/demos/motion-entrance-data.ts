export type QueuedEpisode = { id: string; title: string; guest: string; minutes: number };

export const QUEUE: ReadonlyArray<QueuedEpisode> = [
  { id: "ep48", title: "The Night Ferry", guest: "with Ines Okafor", minutes: 42 },
  { id: "ep49", title: "Salt and Static", guest: "with Tomas Reyes", minutes: 31 },
  { id: "ep50", title: "A Room With No Echo", guest: "with Priya Nair", minutes: 57 },
  { id: "ep51", title: "Field Notes From the Pier", guest: "solo episode", minutes: 24 },
];

export const DRAFTS: ReadonlyArray<QueuedEpisode> = [
  { id: "ep52", title: "What the Tide Leaves", guest: "with Jun Aoki", minutes: 38 },
  { id: "ep53", title: "Low Water, Loud Gulls", guest: "with Mara Lindqvist", minutes: 19 },
  { id: "ep54", title: "Second Take", guest: "listener questions", minutes: 46 },
];

export const SPLIT_OPTIONS = [
  { value: "word", label: "Words" },
  { value: "char", label: "Characters" },
  { value: "line", label: "Lines" },
] as const;

export const BILLING_OPTIONS = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
] as const;

export const SEAT_PRICE = { monthly: 19, yearly: 15.2 } as const;
export const START_LISTENERS = 12_847;
export const EPISODE_DROP_LISTENERS = 1_264;
export const USD = { style: "currency", currency: "USD" } as const;

export const REVEAL_VARIANTS = [
  { variant: "rise", title: "Rise", note: "Lifts 16px into place." },
  { variant: "fade", title: "Fade", note: "Opacity only, for dense layouts." },
  { variant: "blur", title: "Blur", note: "Comes into focus as it lands." },
  { variant: "scale", title: "Scale", note: "Grows from 94%, for cards." },
] as const;

export const RELEASE_NOTES = [
  { tag: "Cleanup", title: "Silence, found for you", body: "Dead air, false starts and long breaths are marked the moment a recording lands." },
  { tag: "Mastering", title: "One loudness for every voice", body: "Each speaker is levelled to the same target, so nobody reaches for the volume." },
  { tag: "Publishing", title: "Out to every app at once", body: "Chapters, transcript and artwork go to the feed in a single export." },
] as const;
