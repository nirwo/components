// Copied from packages/react/src/Leaderboard.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import { useId } from "react";
import type { CSSProperties } from "react";

import { cx } from "./cx";
import { Surface } from "./Surface";

const INITIALS_LENGTH = 2;

export type LeaderboardEntry = {
  id: string;
  name: string;
  score: number;
  /** Places gained since the last ranking. Negative means places lost, 0 means no change. */
  movement: number;
  /** Marks the row that belongs to the person looking at the board. */
  isViewer?: boolean;
};

export type LeaderboardProps = {
  title: string;
  /** Already sorted, best first. */
  entries: ReadonlyArray<LeaderboardEntry>;
  /** What the score counts, e.g. "listens". Read out after each score. */
  scoreUnit: string;
  formatScore?: (score: number) => string;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  emptyText?: string;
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

function describeMovement(movement: number) {
  const places = Math.abs(movement) === 1 ? "place" : "places";
  if (movement > 0) return { direction: "up", shown: String(movement), spoken: `up ${movement} ${places}` };
  if (movement < 0) return { direction: "down", shown: String(-movement), spoken: `down ${-movement} ${places}` };
  return { direction: "flat", shown: "", spoken: "no change" };
}

function Row({ entry, rank, score }: { entry: LeaderboardEntry; rank: number; score: string }) {
  const movement = describeMovement(entry.movement);
  return (
    <li className="pz-board__row" aria-current={entry.isViewer ? "true" : undefined}>
      <span className="pz-board__rank">{rank}</span>
      <span className="pz-initials" aria-hidden="true" style={{ "--pz-turn": rank } as CSSProperties}>
        {initialsOf(entry.name)}
      </span>
      <span className="pz-board__name" dir="auto">
        {entry.name}
        {entry.isViewer ? " (you)" : ""}
      </span>
      <span className="pz-trend" data-direction={movement.direction}>
        <span aria-hidden="true">{movement.shown}</span>
        <span className="pz-sr">{movement.spoken}</span>
      </span>
      <span className="pz-board__score">{score}</span>
    </li>
  );
}

/** Ranked list with scores and how far each entry moved. The viewer's own row is highlighted. */
export function Leaderboard({
  title,
  entries,
  scoreUnit,
  formatScore = String,
  headingLevel = 3,
  emptyText = "No rankings yet.",
  className,
}: LeaderboardProps) {
  const titleId = useId();
  const Heading = `h${headingLevel}` as const;

  return (
    <Surface role="group" aria-labelledby={titleId} className={cx("pz-widget", className)}>
      <div className="pz-widget__head">
        <Heading id={titleId} className="pz-widget__title">
          {title}
        </Heading>
        <span className="pz-widget__note">Ranked by {scoreUnit}</span>
      </div>
      {entries.length === 0 ? <p className="pz-widget__empty">{emptyText}</p> : null}
      <ol className="pz-board__list">
        {entries.map((entry, index) => (
          <Row key={entry.id} entry={entry} rank={index + 1} score={formatScore(entry.score)} />
        ))}
      </ol>
    </Surface>
  );
}
