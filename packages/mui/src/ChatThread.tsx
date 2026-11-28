// Copied from packages/react/src/ChatThread.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";

import { cx } from "./cx";
import { Surface } from "./Surface";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  /** Time as shown, e.g. "14:02". */
  time?: string;
};

export type ChatThreadProps = {
  title: string;
  messages: ReadonlyArray<ChatMessage>;
  /** Shows a placeholder message from the assistant with a blinking caret. */
  isAssistantWriting?: boolean;
  /** Partial reply to show while writing. Not read out until it arrives as a message. */
  draftText?: string;
  assistantName?: string;
  userName?: string;
  /** Message input, placed under the conversation. */
  composer?: ReactNode;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  emptyText?: string;
  className?: string;
};

/** Conversation with an assistant: a scrolling log of both sides, a writing state and a slot for the composer. */
export function ChatThread({
  title,
  messages,
  isAssistantWriting = false,
  draftText = "",
  assistantName = "Assistant",
  userName = "You",
  composer,
  headingLevel = 3,
  emptyText = "Ask a question to start the conversation.",
  className,
}: ChatThreadProps) {
  const titleId = useId();
  const logRef = useRef<HTMLDivElement>(null);
  const Heading = `h${headingLevel}` as const;

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages.length, isAssistantWriting, draftText]);

  return (
    <Surface role="group" aria-labelledby={titleId} className={cx("pz-widget", className)}>
      <Heading id={titleId} className="pz-widget__title">
        {title}
      </Heading>
      <div ref={logRef} className="pz-chat__log" role="log" aria-live="polite" aria-labelledby={titleId} tabIndex={0}>
        {messages.length === 0 && !isAssistantWriting ? <p className="pz-widget__empty">{emptyText}</p> : null}
        {messages.map((message) => (
          <div key={message.id} className="pz-chat__message" data-role={message.role}>
            <p className="pz-chat__author">
              {message.role === "user" ? userName : assistantName}
              {message.time ? <span className="pz-chat__time"> at {message.time}</span> : null}
            </p>
            <p className="pz-chat__bubble" dir="auto">
              {message.text}
            </p>
          </div>
        ))}
        {isAssistantWriting ? (
          <div className="pz-chat__message" data-role="assistant">
            <p className="pz-chat__author">{assistantName}</p>
            <p className="pz-chat__bubble">
              <span className="pz-sr">{assistantName} is writing</span>
              <span aria-hidden="true" dir="auto">
                {draftText}
                <span className="pz-chat__caret" />
              </span>
            </p>
          </div>
        ) : null}
      </div>
      {composer ? <div className="pz-chat__composer">{composer}</div> : null}
    </Surface>
  );
}
