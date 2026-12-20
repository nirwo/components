import Image from "next/image";

type Status = "online" | "away" | "offline";

const people: Array<{ name: string; role: string; status: Status }> = [
  { name: "Amina Voss", role: "Editor", status: "online" },
  { name: "Leo Park", role: "Design", status: "online" },
  { name: "Jun Abe", role: "Data", status: "away" },
  { name: "Nia Okonkwo", role: "Support", status: "offline" },
];

const statusCopy: Record<Status, { label: string; dot: string; text: string }> = {
  online: { label: "Online", dot: "bg-[#1f6a4e] dark:bg-[#8fd0b4]", text: "text-[#1f6a4e] dark:text-[#8fd0b4]" },
  away: { label: "Away", dot: "bg-[#8a6a3b] dark:bg-[#e0c48a]", text: "text-[#8a6a3b] dark:text-[#e0c48a]" },
  offline: { label: "Offline", dot: "bg-[#cfc6b8] dark:bg-[#5c564c]", text: "text-[#4f4940] dark:text-[#c4baad]" },
};

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
}

export type PresenceRowProps = {
  items?: Array<{ name: string; role: string; status: Status }>;
};

/** Who is online, away, or offline. */
export function PresenceRow({ items = people }: PresenceRowProps) {
  return (
    <section className={shell} aria-label="Presence row">
      <div className="flex items-center gap-2.5">
        <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
          <Image
            src="/icons/presence-row.jpg"
            alt=""
            width={36}
            height={36}
            sizes="36px"
            className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
          />
        </span>
        <h3 className="text-sm font-medium tracking-tight">Presence row</h3>
      </div>
      <ul className="mt-3 space-y-2.5">
        {items.map((person) => {
          const tone = statusCopy[person.status];
          return (
            <li key={person.name} className="flex items-center gap-3">
              <span className="relative" aria-hidden="true">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#efeae0] font-serif text-sm dark:bg-[#2a2723]">
                  {initials(person.name)}
                </span>
                <span className={`absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full ring-2 ring-[#fffcf6] dark:ring-[#1d1b17] ${tone.dot}`} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{person.name}</span>
                <span className={`block text-xs ${quiet}`}>{person.role}</span>
              </span>
              <span className={`text-xs font-medium ${tone.text}`}>{tone.label}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
