// Copied from packages/react/src/GoalRings.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import { useId } from "react";
import type { CSSProperties } from "react";

import { cx } from "./cx";
import { Surface } from "./Surface";

const MAX_RINGS = 3;
const VIEW_SIZE = 120;
const CENTRE = VIEW_SIZE / 2;
const OUTER_RADIUS = 52;
const RING_STEP = 15;
const PATH_LENGTH = 100;
const PERCENT = 100;
const START_AT_TOP = `rotate(-90 ${CENTRE} ${CENTRE})`;

export type GoalRing = {
  id: string;
  label: string;
  value: number;
  target: number;
  /** Shown after the numbers, e.g. "episodes". */
  unit?: string;
};

export type GoalRingsProps = {
  title: string;
  /** Two or three goals, drawn from the outer ring inwards. Any beyond three are left out. */
  goals: ReadonlyArray<GoalRing>;
  format?: (value: number) => string;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  emptyText?: string;
  className?: string;
};

function percentOf(goal: GoalRing): number {
  return goal.target > 0 ? Math.round((goal.value / goal.target) * PERCENT) : 0;
}

function Ring({ goal, index }: { goal: GoalRing; index: number }) {
  const radius = OUTER_RADIUS - index * RING_STEP;
  const filled = Math.min(PATH_LENGTH, Math.max(0, percentOf(goal)));
  return (
    <g style={{ "--pz-turn": index } as CSSProperties}>
      <circle className="pz-rings__track" cx={CENTRE} cy={CENTRE} r={radius} />
      {filled > 0 ? (
        <circle
          className="pz-rings__arc"
          cx={CENTRE}
          cy={CENTRE}
          r={radius}
          pathLength={PATH_LENGTH}
          strokeDasharray={`${filled} ${PATH_LENGTH}`}
          transform={START_AT_TOP}
        />
      ) : null}
    </g>
  );
}

/** Up to three goals as concentric rings, each spelled out in a legend beside them. */
export function GoalRings({
  title,
  goals,
  format = String,
  headingLevel = 3,
  emptyText = "No goals set yet.",
  className,
}: GoalRingsProps) {
  const titleId = useId();
  const shown = goals.slice(0, MAX_RINGS);
  const Heading = `h${headingLevel}` as const;

  return (
    <Surface role="group" aria-labelledby={titleId} className={cx("pz-widget", className)}>
      <Heading id={titleId} className="pz-widget__title">
        {title}
      </Heading>
      {shown.length === 0 ? (
        <p className="pz-widget__empty">{emptyText}</p>
      ) : (
        <div className="pz-rings__body">
          <svg className="pz-rings__plot" viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`} aria-hidden="true">
            {shown.map((goal, index) => (
              <Ring key={goal.id} goal={goal} index={index} />
            ))}
          </svg>
          <ul className="pz-rings__legend">
            {shown.map((goal, index) => (
              <li key={goal.id} style={{ "--pz-turn": index } as CSSProperties}>
                <span className="pz-rings__key" aria-hidden="true" />
                <span className="pz-rings__label">{goal.label}</span>
                <span className="pz-rings__percent">{percentOf(goal)}%</span>
                <span className="pz-widget__note">
                  {format(goal.value)} of {format(goal.target)}
                  {goal.unit ? ` ${goal.unit}` : ""}
                  {goal.value >= goal.target ? ", reached" : ""}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Surface>
  );
}
