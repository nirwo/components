"use client";

import { useId, useState } from "react";
import Box from "@mui/material/Box";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import type { SxProps, Theme } from "@mui/material/styles";

import { Hint, Label } from "./parts";
import { mix, pz } from "./theme";

export type RadioCardOption<T extends string> = {
  value: T;
  title: string;
  description?: string;
  /** Short extra fact shown beside the title, e.g. a price. */
  meta?: string;
  isDisabled?: boolean;
};

export type RadioCardsProps<T extends string> = {
  label: string;
  options: ReadonlyArray<RadioCardOption<T>>;
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  hint?: string;
  /** Form field name. Generated when omitted. */
  name?: string;
  className?: string;
  sx?: SxProps<Theme>;
};

/** Pick one option when each needs a title and a sentence: an MUI RadioGroup of cards. */
export function RadioCards<T extends string>({ label, options, value, defaultValue, onValueChange, hint, name, className, sx }: RadioCardsProps<T>) {
  const autoId = useId();
  const [inner, setInner] = useState(defaultValue);
  const selected = value ?? inner;
  const hintId = hint ? `${autoId}-hint` : undefined;

  return (
    <FormControl component="fieldset" aria-describedby={hintId} className={className} sx={[{ m: 0, p: 0, border: 0, minWidth: 0 }, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Label component="legend" sx={{ p: 0, mb: 1 }}>
        {label}
      </Label>
      <RadioGroup
        name={name ?? autoId}
        value={selected ?? ""}
        onChange={(event) => {
          const next = event.target.value as T;
          setInner(next);
          onValueChange?.(next);
        }}
        sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: 1.5 }}
      >
        {options.map((option) => {
          const isOn = option.value === selected;
          return (
            <FormControlLabel
              key={option.value}
              value={option.value}
              disabled={option.isDisabled}
              control={<Radio sx={{ p: 0, mt: "2px" }} />}
              label={
                <Box sx={{ display: "flex", gap: 1.5, alignItems: "flex-start", justifyContent: "space-between", width: "100%" }}>
                  <Box>
                    <Box component="span" dir="auto" sx={{ display: "block", font: `600 15px/1.3 ${pz.fontBody}`, color: pz.ink }}>
                      {option.title}
                    </Box>
                    {option.description ? (
                      <Box component="span" dir="auto" sx={{ display: "block", mt: 0.5, fontSize: 14, lineHeight: 1.45, color: pz.inkSoft }}>
                        {option.description}
                      </Box>
                    ) : null}
                  </Box>
                  {option.meta ? (
                    <Box component="span" sx={{ font: `700 14px/1.3 ${pz.fontBody}`, color: pz.ink, whiteSpace: "nowrap" }}>
                      {option.meta}
                    </Box>
                  ) : null}
                </Box>
              }
              sx={{
                m: 0,
                gap: 1.5,
                alignItems: "flex-start",
                p: 2,
                borderRadius: pz.radiusControl,
                background: isOn ? mix(pz.primary, 10, pz.surface) : pz.surface,
                boxShadow: `inset 0 0 0 ${isOn ? 2 : 1}px ${isOn ? pz.primary : pz.lineStrong}`,
                transition: "box-shadow 0.15s, background 0.15s",
                "& .MuiFormControlLabel-label": { flex: 1 },
                "&:has(.Mui-focusVisible)": { outline: `2px solid ${pz.focus}`, outlineOffset: 2 },
              }}
            />
          );
        })}
      </RadioGroup>
      {hint ? <Hint id={hintId}>{hint}</Hint> : null}
    </FormControl>
  );
}
