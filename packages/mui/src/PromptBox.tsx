"use client";

import { useId, useState } from "react";
import type { KeyboardEvent } from "react";
import Box from "@mui/material/Box";
import InputBase from "@mui/material/InputBase";
import type { SxProps, Theme } from "@mui/material/styles";

import { Button } from "./Button";
import { srOnly } from "./parts";
import { mix, pz } from "./theme";

export type PromptBoxProps = {
  /** Accessible name for the text area. */
  label: string;
  placeholder?: string;
  sendLabel?: string;
  /** Called with the trimmed text. Enter sends, Shift+Enter adds a line. */
  onSend: (text: string) => void;
  className?: string;
  sx?: SxProps<Theme>;
};

/** Message input that grows with its text: a multiline MUI InputBase beside a spark button. */
export function PromptBox({ label, placeholder, sendLabel = "Send", onSend, className, sx }: PromptBoxProps) {
  const id = useId();
  const [text, setText] = useState("");
  const trimmed = text.trim();

  const send = () => {
    if (!trimmed) return;
    onSend(trimmed);
    setText("");
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    send();
  };

  return (
    <Box
      className={className}
      sx={[
        {
          display: "flex",
          alignItems: "flex-end",
          gap: "10px",
          p: "10px 10px 10px 18px",
          borderRadius: pz.radiusContainer,
          background: pz.surface,
          boxShadow: pz.shadowLift,
          "&:focus-within": { boxShadow: `inset 0 0 0 1px ${pz.primary}, 0 0 0 4px ${mix(pz.primary, 16)}, ${pz.shadow}` },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Box component="label" htmlFor={id} sx={srOnly}>
        {label}
      </Box>
      <InputBase
        id={id}
        multiline
        maxRows={7}
        value={text}
        placeholder={placeholder}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={onKeyDown}
        sx={{ flex: 1, minWidth: 0, py: "11px", font: `400 16px/1.4 ${pz.fontBody}`, "& textarea:focus-visible": { boxShadow: "none", outline: 0 } }}
      />
      <Button variant="spark" disabled={!trimmed} onClick={send}>
        {sendLabel}
      </Button>
    </Box>
  );
}
