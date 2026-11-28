"use client";

import Box from "@mui/material/Box";
import MuiStepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepButton from "@mui/material/StepButton";
import StepLabel from "@mui/material/StepLabel";
import type { SxProps, Theme } from "@mui/material/styles";

import { srOnly } from "./parts";
import { pz } from "./theme";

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
  sx?: SxProps<Theme>;
};

type StepStatus = "done" | "current" | "upcoming";

const STATUS_TEXT: Record<StepStatus, string> = { done: "Done", current: "In progress", upcoming: "Not started" };

function statusOf(index: number, currentIndex: number): StepStatus {
  if (index < currentIndex) return "done";
  if (index === currentIndex) return "current";
  return "upcoming";
}

/** Shows progress through a short, ordered flow. MUI Stepper, with step buttons when `onStepSelect` is set. */
export function Stepper({ label, steps, value, onStepSelect, className, sx }: StepperProps) {
  const currentIndex = steps.findIndex((step) => step.id === value);

  return (
    <Box role="group" aria-label={label} className={className} sx={sx}>
      <MuiStepper activeStep={currentIndex} nonLinear={Boolean(onStepSelect)} alternativeLabel>
        {steps.map((step, index) => {
          const status = statusOf(index, currentIndex);
          const text = (
            <>
              <Box component="span" sx={{ display: "block", font: `600 14px/1.3 ${pz.fontBody}`, color: pz.ink }}>
                {step.label}
              </Box>
              <Box component="span" sx={srOnly}>{`(${STATUS_TEXT[status]})`}</Box>
              {step.description ? (
                <Box component="span" sx={{ display: "block", mt: 0.5, fontSize: 13, color: pz.inkSoft }}>
                  {step.description}
                </Box>
              ) : null}
            </>
          );
          return (
            <Step key={step.id} completed={status === "done"} aria-current={status === "current" ? "step" : undefined}>
              {onStepSelect ? (
                <StepButton onClick={() => onStepSelect(step.id)}>{text}</StepButton>
              ) : (
                <StepLabel>{text}</StepLabel>
              )}
            </Step>
          );
        })}
      </MuiStepper>
    </Box>
  );
}
