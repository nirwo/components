import type { CSSProperties } from "react";

import { cx } from "./cx";

const INITIALS_LENGTH = 2;

export type Person = { name: string; src?: string };

export type AvatarStackProps = {
  /** Accessible name for the group, e.g. "Guests". */
  label: string;
  people: ReadonlyArray<Person>;
  /** Show at most this many faces, then a "+N" count. */
  max?: number;
  className?: string;
};

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, INITIALS_LENGTH)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}

/** Overlapping faces. People without a photo get initials on a colour derived from the hue. */
export function AvatarStack({ label, people, max = 4, className }: AvatarStackProps) {
  const shown = people.slice(0, max);
  const hiddenCount = people.length - shown.length;

  return (
    <ul className={cx("pz-avatars", className)} aria-label={label}>
      {shown.map((person, index) => (
        <li key={person.name} title={person.name} style={{ "--pz-turn": index } as CSSProperties}>
          {person.src ? (
            // eslint-disable-next-line @next/next/no-img-element -- the kit must not depend on a framework image component
            <img src={person.src} alt="" />
          ) : (
            <span aria-hidden="true">{initialsOf(person.name)}</span>
          )}
          <span className="pz-sr">{person.name}</span>
        </li>
      ))}
      {hiddenCount > 0 ? (
        <li data-more="">
          <span aria-hidden="true">+{hiddenCount}</span>
          <span className="pz-sr">and {hiddenCount} more</span>
        </li>
      ) : null}
    </ul>
  );
}
