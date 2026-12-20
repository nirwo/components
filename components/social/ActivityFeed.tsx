import Image from "next/image";

const events = [
  { id: "note", title: "Amina published the cedar note", time: "2 min ago", tone: "bg-[#1f6a4e] dark:bg-[#8fd0b4]" },
  { id: "join", title: "Leo joined the north lane", time: "18 min ago", tone: "bg-[#b5522a] dark:bg-[#e7a36f]" },
  { id: "bill", title: "Billing closed invoice 441", time: "1 hour ago", tone: "bg-[#8a6a3b] dark:bg-[#e0c48a]" },
  { id: "comment", title: "Nia commented on the retention grid", time: "3 hours ago", tone: "bg-[#1f4e78] dark:bg-[#a9cce6]" },
];

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type ActivityFeedProps = {
  items?: Array<{ id: string; title: string; time: string; tone: string }>;
};

/** Recent team events on a vertical line. */
export function ActivityFeed({ items = events }: ActivityFeedProps) {
  return (
    <section className={shell} aria-label="Activity feed">
      <div className="flex items-center gap-2.5">
        <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
          <Image
            src="/icons/activity-feed.jpg"
            alt=""
            width={36}
            height={36}
            sizes="36px"
            className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
          />
        </span>
        <h3 className="text-sm font-medium tracking-tight">Activity feed</h3>
      </div>
      <ol className="mt-3">
        {items.map((item, index) => (
          <li key={item.id} className="relative flex gap-3 pb-4 last:pb-0">
            {index === items.length - 1 ? null : (
              <span className="absolute top-3 left-[5px] h-[calc(100%-4px)] w-px bg-[#e4dcd0] dark:bg-[#34302a]" aria-hidden="true" />
            )}
            <span className={`relative mt-1 h-3 w-3 shrink-0 rounded-full ${item.tone}`} aria-hidden="true" />
            <span>
              <span className="block text-sm">{item.title}</span>
              <span className={`block text-xs ${quiet}`}>{item.time}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
