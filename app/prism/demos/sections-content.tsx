import type { ReactNode } from "react";

import type {
  ComparisonPlan,
  ComparisonRow,
  FaqItem,
  FeatureItem,
  FooterColumn,
  PricingPlan,
  Stat,
  Testimonial,
} from "@prism/react";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function Initials({ children }: { children: string }) {
  return (
    <span className="pzd-sections-initials" aria-hidden="true">
      {children}
    </span>
  );
}

export const FEATURES: FeatureItem[] = [
  {
    title: "Record everyone on their own track",
    body: "Send a guest one link. Tideline records each voice locally at full quality and syncs the tracks when the call ends, so a bad connection never ends up in the episode.",
    icon: <Icon><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></Icon>,
  },
  {
    title: "Edit by deleting words",
    body: "Cut a sentence from the transcript and the audio follows.",
    icon: <Icon><path d="M4 6h16M4 12h10M4 18h13" /></Icon>,
  },
  {
    title: "Publish everywhere at once",
    body: "One schedule sends the episode to every podcast directory you use.",
    icon: <Icon><path d="M12 19V5M6 11l6-6 6 6" /></Icon>,
  },
  {
    title: "See who stays to the end",
    body: "Listener stats show where people drop off, episode by episode.",
    icon: <Icon><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></Icon>,
  },
  {
    title: "Show notes drafted for you",
    body: "Chapters, links and a summary, ready for you to correct.",
    icon: <Icon><path d="M6 3h9l4 4v14H6zM9 12h6M9 16h6" /></Icon>,
  },
];

export const PLANS: Omit<PricingPlan, "action">[] = [
  {
    id: "solo",
    name: "Solo",
    description: "One show, one host, the occasional guest.",
    price: { monthly: "$12", yearly: "$10" },
    features: [
      { label: "Record up to 2 tracks", isIncluded: true },
      { label: "Hosting for 5 hours a month", isIncluded: true },
      { label: "Transcript editing", isIncluded: true },
      { label: "Listener drop-off stats", isIncluded: false },
      { label: "Shared team workspace", isIncluded: false },
    ],
  },
  {
    id: "studio",
    name: "Studio",
    description: "A weekly show with an editor and regular guests.",
    price: { monthly: "$29", yearly: "$24" },
    isRecommended: true,
    features: [
      { label: "Record up to 8 tracks", isIncluded: true },
      { label: "Hosting for 30 hours a month", isIncluded: true },
      { label: "Transcript editing", isIncluded: true },
      { label: "Listener drop-off stats", isIncluded: true },
      { label: "Shared team workspace", isIncluded: false },
    ],
  },
  {
    id: "network",
    name: "Network",
    description: "Several shows that share people, music and sponsors.",
    price: { monthly: "$79", yearly: "$66" },
    features: [
      { label: "Record up to 16 tracks", isIncluded: true },
      { label: "Unlimited hosting", isIncluded: true },
      { label: "Transcript editing", isIncluded: true },
      { label: "Listener drop-off stats", isIncluded: true },
      { label: "Shared team workspace", isIncluded: true },
    ],
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "harbour",
    isFeatured: true,
    quote: "We used to lose a day to syncing tracks. Now the edit starts ten minutes after the guest hangs up.",
    name: "Ines Varga",
    role: "Producer, The Long Harbour",
    avatar: <Initials>IV</Initials>,
  },
  {
    id: "margins",
    quote: "Deleting a sentence in the transcript and hearing it gone is the first editing tool my co-host was willing to learn.",
    name: "Tobias Reuel",
    role: "Host, Margin Notes",
    avatar: <Initials>TR</Initials>,
  },
  {
    id: "kettle",
    quote: "The drop-off chart told us our intro was two minutes too long. We cut it and completion went up.",
    name: "Dalia Moreno",
    role: "Editor, Kettle Hours",
    avatar: <Initials>DM</Initials>,
  },
  {
    id: "signal",
    quote: "Guests click one link and they are in. Nobody has asked me how to install anything since we switched.",
    name: "Okon Bassey",
    role: "Host, Low Signal",
    avatar: <Initials>OB</Initials>,
  },
  {
    id: "fieldwork",
    quote: "Five shows, one music library, one sponsor calendar. It finally feels like a network and not five folders.",
    name: "Hanne Solberg",
    role: "Head of audio, Fieldwork Radio",
    avatar: <Initials>HS</Initials>,
  },
];

export const FAQS: FaqItem[] = [
  {
    question: "Do my guests need an account?",
    answer: "No. You send a link, they open it in a browser and allow the microphone. Their track uploads while you talk.",
  },
  {
    question: "What happens if a guest loses their connection?",
    answer: "Their audio keeps recording on their own device and finishes uploading when they are back online. You will see the track fill in.",
  },
  {
    question: "Can I move an existing show to Tideline?",
    answer: "Yes. Paste your current feed address and we import every episode, then redirect the old feed so subscribers stay subscribed.",
  },
  {
    question: "Can I change plans later?",
    answer: "Any time, from Settings. Moving up takes effect straight away; moving down applies from your next billing date.",
  },
];

export const STATS: Stat[] = [
  { value: "41,000", label: "Episodes published last year" },
  { value: "9 min", label: "Median time from hang-up to first edit" },
  { value: "99.98%", label: "Feed uptime over twelve months" },
  { value: "63", label: "Countries with active shows" },
];

export const SHOWS = ["The Long Harbour", "Margin Notes", "Kettle Hours", "Low Signal", "Fieldwork Radio", "Nine Rooms"];

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: "Product",
    links: [
      { label: "Recording", href: "#recording" },
      { label: "Editing", href: "#editing" },
      { label: "Publishing", href: "#publishing" },
      { label: "Pricing", href: "#pricing", isCurrent: true },
    ],
  },
  {
    heading: "Learn",
    links: [
      { label: "Start a show", href: "#start" },
      { label: "Microphone guide", href: "#microphones" },
      { label: "Help centre", href: "#help" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "#about" },
      { label: "Careers", href: "#careers" },
      { label: "Contact", href: "#contact" },
    ],
  },
];

export const COMPARISON_PLANS: ComparisonPlan[] = [
  { id: "solo", name: "Solo" },
  { id: "studio", name: "Studio", isRecommended: true },
  { id: "network", name: "Network" },
];

export const COMPARISON_ROWS: ComparisonRow[] = [
  { feature: "Shows", values: { solo: "1", studio: "3", network: "Unlimited" } },
  { feature: "Separate tracks per recording", values: { solo: "2", studio: "8", network: "16" } },
  { feature: "Transcript editing", values: { solo: true, studio: true, network: true } },
  { feature: "Scheduled publishing", values: { solo: true, studio: true, network: true } },
  { feature: "Listener drop-off stats", values: { solo: false, studio: true, network: true } },
  { feature: "Guest reminders by email", values: { solo: false, studio: true, network: true } },
  { feature: "Shared music and sponsor library", values: { solo: false, studio: false, network: true } },
];
