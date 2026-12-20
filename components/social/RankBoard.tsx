import Image from "next/image";

const number = new Intl.NumberFormat("en-US");

const rows = [
  { rank: 1, name: "Amina Voss", points: 12840, you: false },
  { rank: 2, name: "Leo Park", points: 11920, you: false },
  { rank: 3, name: "You", points: 11040, you: true },
  { rank: 4, name: "Jun Abe", points: 9860, you: false },
  { rank: 5, name: "Rita Cole", points: 9420, you: false },
];

const rankTone = ["text-[#b5522a] dark:text-[#e7a36f]", "text-[#1f6a4e] dark:text-[#8fd0b4]", "text-[#8a6a3b] dark:text-[#e0c48a]"];

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type RankBoardProps = {
  items?: Array<{ rank: number; name: string; points: number; you: boolean }>;
};

/** A short ladder with your row marked. */
export function RankBoard({ items = rows }: RankBoardProps) {
  return (
    <section className={shell} aria-label="Rank board">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/rank-board.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <h3 className="text-sm font-medium tracking-tight">Rank board</h3>
        </div>
        <p className={`text-xs ${quiet}`}>This season</p>
      </div>
      <ol className="mt-2">
        {items.map((item) => (
          <li
            key={item.rank}
            className={`flex items-center gap-3 rounded-xl px-2 py-2 ${
              item.you ? "bg-[#f8efe8] dark:bg-[#2a211b]" : ""
            }`}
          >
            <span className={`w-6 font-serif text-lg tabular-nums ${rankTone[item.rank - 1] ?? quiet}`}>{item.rank}</span>
            <span className="min-w-0 flex-1 truncate text-sm font-medium">
              {item.name}
              {item.you ? <span className={`ml-2 text-xs font-normal ${quiet}`}>your lane</span> : null}
            </span>
            <span className="font-serif text-sm tabular-nums">{number.format(item.points)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
