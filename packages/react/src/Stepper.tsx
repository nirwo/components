"use client";

import type { ReactNode } from "react";

import { cx } from "./cx";

export type StepperStep = { id: string; label: string; description?: string };

export type StepperProps = {
  /** Accessible name for the flow, e.g. "Publish an episode". */
  label: string;
  /** Steps in the order the user completes them. */
  steps: ReadonlyArray<StepperStep>;
  /** Id of the step in progress. Steps before it count as done. */
  value: string;
  /** When set, each step becomes a button that reports its id. */
  onStepSelect?: (id: string) => void;
  className?: string;
};

type StepStatus = "done" | "current" | "upcoming";

const STATUS_TEXT: Record<StepStatus, string> = { done: "Done", current: "In progress", upcoming: "Not started" };

function statusOf(index: number, currentIndex: number): StepStatus {
  if (index < currentIndex) return "done";
  if (index === currentIndex) return "current";
  return "upcoming";
}

/** Shows progress through a short, ordered flow: what is done, where you are, and what is left. */
export function Stepper({ label, steps, value, onStepSelect, className }: StepperProps) {
  const currentIndex = steps.findIndex((step) => step.id === value);

  const frame = (step: StepperStep, body: ReactNode) =>
    onStepSelect ? (
      <button type="button" className="pz-stepper__item" onClick={() => onStepSelect(step.id)}>
        {body}
      </button>
    ) : (
      <div className="pz-stepper__item">{body}</div>
    );

  return (
    <div role="group" aria-label={label} className={cx("pz-stepper", className)}>
      <ol className="pz-stepper__list">
        {steps.map((step, index) => {
          const status = statusOf(index, currentIndex);
          return (
            <li
              key={step.id}
              className="pz-stepper__step"
              data-status={status}
              aria-current={status === "current" ? "step" : undefined}
            >
              {frame(
                step,
                <>
                  <span className="pz-stepper__marker" aria-hidden="true">
                    {status === "done" ? <span className="pz-stepper__check" /> : index + 1}
                  </span>
                  <span className="pz-stepper__text">
                    <span className="pz-stepper__label">{step.label}</span>
                    <span className="pz-sr">{`(${STATUS_TEXT[status]})`}</span>
                    {step.description ? <span className="pz-stepper__detail">{step.description}</span> : null}
                  </span>
                </>,
              )}
              <span className="pz-stepper__line" aria-hidden="true" />
            </li>
          );
        })}
      </ol>
    </div>
  );
}
