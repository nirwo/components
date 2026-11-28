"use client";

import { useId, useState } from "react";
import type { KeyboardEvent } from "react";

import { Button } from "./Button";
import { cx } from "./cx";

export type PromptBoxProps = {
  /** Accessible name for the text area. */
  label: string;
  placeholder?: string;
  sendLabel?: string;
  /** Called with the trimmed text. Enter sends, Shift+Enter adds a line. */
  onSend: (text: string) => void;
  className?: string;
};

/** Message input that grows with its text. */
export function PromptBox({ label, placeholder, sendLabel = "Send", onSend, className }: PromptBoxProps) {
  const id = useId();
  const [text, setText] = useState("");
  const trimmed = text.trim();

  const send = () => {
    if (!trimmed) return;
    onSend(trimmed);
    setText("");
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    send();
  };

  return (
    <div className={cx("pz-prompt", className)}>
      <label className="pz-sr" htmlFor={id}>
        {label}
      </label>
      <textarea
        id={id}
        rows={1}
        value={text}
        placeholder={placeholder}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={onKeyDown}
      />
      <Button variant="spark" disabled={!trimmed} onClick={send}>
        {sendLabel}
      </Button>
    </div>
  );
}
