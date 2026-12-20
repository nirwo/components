"use client";

import Image from "next/image";
import { useState } from "react";

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

const stats = [
  { label: "Notes", value: "128" },
  { label: "Replies", value: "86" },
  { label: "Streak", value: "14" },
];

export type ProfilePlaqueProps = {
  name?: string;
  role?: string;
  place?: string;
};

/** A person, three counts, and a follow control. */
export function ProfilePlaque({
  name = "Sable Ortega",
  role = "Lane keeper, Cedar",
  place = "Lisbon",
}: ProfilePlaqueProps) {
  const [following, setFollowing] = useState(false);
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

  return (
    <section className={shell} aria-label="Profile plaque">
      <div className="flex items-start gap-3">
        <span className="relative h-12 w-12 shrink-0" aria-hidden="true">
          <span className="block h-full w-full overflow-hidden rounded-2xl border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/profile-plaque.jpg"
              alt=""
              width={48}
              height={48}
              sizes="48px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <span className="absolute -right-1 -bottom-1 rounded-md bg-[#1d1a16] px-1 py-0.5 text-[9px] font-semibold leading-none text-[#f4efe6] ring-2 ring-[#fffcf6] dark:bg-[#f4efe6] dark:text-[#1d1a16] dark:ring-[#1d1b17]">
            {initials}
          </span>
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-medium">{name}</h3>
          <p className={`truncate text-xs ${quiet}`}>{role}</p>
          <p className={`truncate text-xs ${quiet}`}>{place}</p>
        </div>
        <button
          type="button"
          aria-pressed={following}
          onClick={() => setFollowing((value) => !value)}
          className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b5522a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffcf6] dark:focus-visible:ring-[#e7a36f] dark:focus-visible:ring-offset-[#1d1b17] ${
            following
              ? "bg-[#efeae0] text-[#1d1a16] hover:bg-[#e5ded0] dark:bg-[#2a2723] dark:text-[#f4efe6] dark:hover:bg-[#35312c]"
              : "bg-[#8d3e1e] text-white hover:bg-[#773318] dark:bg-[#e7a36f] dark:text-[#1d1a16] dark:hover:bg-[#efb587]"
          }`}
        >
          {following ? "Following" : "Follow"}
        </button>
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-[#e4dcd0] pt-3 dark:border-[#34302a]">
        {stats.map((stat) => (
          <div key={stat.label}>
            <dt className={`text-[11px] uppercase tracking-[0.12em] ${quiet}`}>{stat.label}</dt>
            <dd className="font-serif text-xl tabular-nums">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
