import Image from "next/image";

type MarkState = "done" | "now" | "next";

type Mark = { name: string; date: string; state: MarkState };

const marks: Mark[] = [
  { name: "Survey", date: "Apr 2", state: "done" },
  { name: "Prototype", date: "Apr 18", state: "done" },
  { name: "Beta", date: "May 9", state: "now" },
  { name: "Release", date: "Jun 2", state: "next" },
];

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type MilestoneRailProps = {
  items?: Mark[];
};

/** A project told as four dated marks. */
export function MilestoneRail({ items = marks }: MilestoneRailProps) {
  return (
    <section className={shell} aria-label="Milestone rail">
      <div className="flex items-center gap-2.5">
        <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
          <Image
            src="/icons/milestone-rail.jpg"
            alt=""
            width={36}
            height={36}
            sizes="36px"
            className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
          />
        </span>
        <h3 className="text-sm font-medium tracking-tight">Milestone rail</h3>
      </div>
      <div className="relative mt-4">
        <span className="absolute top-[7px] right-6 left-6 h-px bg-[#e4dcd0] dark:bg-[#34302a]" aria-hidden="true" />
        <ol className="grid grid-cols-4 gap-2">
        {items.map((item) => (
          <li key={item.name} className="relative min-w-0">
            <span
              className={`relative block h-3.5 w-3.5 rounded-full border-2 ${
                item.state === "next"
                  ? "border-[#e4dcd0] bg-[#fffcf6] dark:border-[#34302a] dark:bg-[#1d1b17]"
                  : item.state === "now"
                    ? "border-[#b5522a] bg-[#b5522a] dark:border-[#e7a36f] dark:bg-[#e7a36f]"
                    : "border-[#1f6a4e] bg-[#1f6a4e] dark:border-[#8fd0b4] dark:bg-[#8fd0b4]"
              }`}
              aria-hidden="true"
            />
            <p className="mt-2 text-xs font-medium leading-tight">{item.name}</p>
            <p className={`text-[11px] ${quiet}`}>{item.date}</p>
            <p className="sr-only">{item.state === "done" ? "Complete" : item.state === "now" ? "Current" : "Upcoming"}</p>
          </li>
        ))}
        </ol>
      </div>
    </section>
  );
}
