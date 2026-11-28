"use client";

import { useEffect, useRef, useState } from "react";

import { ChatThread, LiveCounter, NotificationStack, PromptBox } from "@prism/react";
import type { ChatMessage } from "@prism/react";

import { CANNED_REPLY, NOTIFICATIONS, OPENING_MESSAGES } from "./widgets-data";

const STARTING_LISTENERS = 1284;
const TICK_MS = 2_000;
const DRIFT = [7, -3, 12, 4, -9, 6, -2, 15, -11, 3];
const WORD_MS = 90;
const thousands = new Intl.NumberFormat("en-US");

/** LiveCounter fed by a repeating drift so the number moves without a server. */
export function LiveListenersDemo() {
  const [listeners, setListeners] = useState(STARTING_LISTENERS);

  useEffect(() => {
    let step = 0;
    const timer = setInterval(() => {
      step += 1;
      const change = DRIFT[step % DRIFT.length];
      setListeners((previous) => previous + change);
    }, TICK_MS);
    return () => clearInterval(timer);
  }, []);

  return (
    <LiveCounter
      title="Listening right now"
      value={listeners}
      unit="people across all episodes"
      format={(value) => thousands.format(value)}
      headingLevel={4}
    />
  );
}

/** NotificationStack holding its items in state. */
export function InboxDemo() {
  const [items, setItems] = useState(NOTIFICATIONS);

  return (
    <div className="pzd-widgets__stack">
      <NotificationStack
        title="Studio inbox"
        items={items}
        onDismiss={(id) => setItems((previous) => previous.filter((item) => item.id !== id))}
        onMarkAllRead={() => setItems((previous) => previous.map((item) => ({ ...item, isUnread: false })))}
        headingLevel={4}
      />
      {items.length === 0 ? (
        <button type="button" className="pzd-widgets__reset" onClick={() => setItems(NOTIFICATIONS)}>
          Bring the notifications back
        </button>
      ) : null}
    </div>
  );
}

/** ChatThread with PromptBox as its composer and a canned reply written out word by word. */
export function AssistantDemo() {
  const [messages, setMessages] = useState<ChatMessage[]>(OPENING_MESSAGES);
  const [draft, setDraft] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => clearInterval(timer.current ?? undefined), []);

  const reply = () => {
    const words = CANNED_REPLY.split(" ");
    let written = 0;
    setDraft("");
    clearInterval(timer.current ?? undefined);
    timer.current = setInterval(() => {
      written += 1;
      if (written <= words.length) {
        setDraft(words.slice(0, written).join(" "));
        return;
      }
      clearInterval(timer.current ?? undefined);
      setDraft(null);
      setMessages((previous) => [...previous, { id: `a${previous.length}`, role: "assistant", text: CANNED_REPLY }]);
    }, WORD_MS);
  };

  const send = (text: string) => {
    setMessages((previous) => [...previous, { id: `u${previous.length}`, role: "user", text }]);
    reply();
  };

  return (
    <ChatThread
      title="Ask about your show"
      messages={messages}
      isAssistantWriting={draft !== null}
      draftText={draft ?? ""}
      assistantName="Tideline assistant"
      headingLevel={4}
      composer={<PromptBox label="Message the assistant" placeholder="Try: draft show notes for episode 48" onSend={send} />}
    />
  );
}
