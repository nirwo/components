"use client";

import { useState } from "react";

import { Button, Drawer, EmptyState, Field, Kbd, Popover, ToastProvider } from "@prism/react";

import { DemoBlock } from "./DemoBlock";
import {
  AlertDemo,
  BannerDemo,
  CopyButtonDemo,
  ProgressRingDemo,
  SkeletonDemo,
  ToastTriggers,
} from "./overlays-feedback";
import "./overlays.css";

const SHORTCUTS = [
  { action: "Open commands", keys: ["Ctrl", "K"] },
  { action: "Split the clip at the playhead", keys: ["S"] },
  { action: "Publish now", keys: ["Ctrl", "Shift", "P"] },
];

function DrawerDemo() {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Edit episode details</Button>
      <Drawer
        open={isOpen}
        onClose={close}
        title="Episode details"
        closeLabel="Close episode details"
        footer={
          <>
            <Button variant="quiet" onClick={close}>
              Cancel
            </Button>
            <Button onClick={close}>Save details</Button>
          </>
        }
      >
        <div className="pzd-ov-form">
          <Field label="Title" defaultValue="The small hours" dir="auto" />
          <Field label="Guest" defaultValue="Mei Tanaka" dir="auto" />
          <Field
            label="Publish date"
            type="date"
            defaultValue="2026-12-03"
            hint="Episodes go out at 07:00 in your time zone."
          />
        </div>
      </Drawer>
    </>
  );
}

function MicrophoneArt() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="32"
      height="32"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" />
    </svg>
  );
}

/** Showcase blocks for the overlays group: messages, sheets, placeholders and small helpers. */
export function OverlaysDemo() {
  return (
    <>
      <DemoBlock title="Banner" note="One announcement for the whole page, with a single follow-up." isWide>
        <BannerDemo />
      </DemoBlock>
      <DemoBlock title="Toast" note="Confirms something that just happened, then gets out of the way.">
        <ToastProvider>
          <ToastTriggers />
        </ToastProvider>
      </DemoBlock>
      <DemoBlock title="Alert" note="A message that stays next to the thing it is about.">
        <AlertDemo />
      </DemoBlock>
      <DemoBlock title="Drawer" note="A side sheet for a short task that keeps the page in view.">
        <DrawerDemo />
      </DemoBlock>
      <DemoBlock title="Popover" note="A small panel that opens from a button and closes with Escape.">
        <Popover label="Who can listen">
          <div className="pzd-ov-popover">
            <p>Episode 48 is open to everyone. Supporters hear new episodes two days early.</p>
            <Button size="sm">Change access</Button>
          </div>
        </Popover>
      </DemoBlock>
      <DemoBlock title="Skeleton" note="Holds the shape of content while it loads.">
        <SkeletonDemo />
      </DemoBlock>
      <DemoBlock title="Progress ring" note="Progress for work with a known size, such as an upload.">
        <ProgressRingDemo />
      </DemoBlock>
      <DemoBlock title="Empty state" note="Says why a view is empty and what to do first.">
        <EmptyState
          headingLevel={4}
          illustration={<MicrophoneArt />}
          title="No episodes yet"
          action={<Button>Record an episode</Button>}
        >
          Record or upload your first episode and it will appear here.
        </EmptyState>
      </DemoBlock>
      <DemoBlock title="Kbd" note="Key caps for shortcuts, alone or as a combination.">
        <dl className="pzd-ov-keys">
          {SHORTCUTS.map((shortcut) => (
            <div key={shortcut.action} className="pzd-ov-keys__row">
              <dt>{shortcut.action}</dt>
              <dd>
                <Kbd keys={shortcut.keys} />
              </dd>
            </div>
          ))}
        </dl>
      </DemoBlock>
      <DemoBlock title="Copy button" note="Copies a value and confirms it in place.">
        <CopyButtonDemo />
      </DemoBlock>
    </>
  );
}
