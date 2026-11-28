"use client";

import { useState } from "react";

import { Alert, Banner, Button, CopyButton, ProgressRing, Skeleton, useToast } from "@prism/react";

const FEED_URL = "https://tideline.example/feeds/small-hours.xml";
const UPLOAD_TOTAL_MB = 86;
const UPLOAD_STEP_MB = 21.5;
const megabytes = (value: number, max: number) => `${Math.round(value)} of ${max} MB`;

/** Buttons that raise one toast of each tone. Must sit inside a ToastProvider. */
export function ToastTriggers() {
  const showToast = useToast();
  const [restoredCount, setRestoredCount] = useState(0);

  return (
    <>
      <div className="pzd-ov-row">
        <Button
          onClick={() =>
            showToast({
              tone: "success",
              title: "Episode 48 is live",
              description: "It reaches podcast apps within the hour.",
            })
          }
        >
          Publish episode
        </Button>
        <Button
          variant="quiet"
          onClick={() =>
            showToast({
              title: "Draft moved to the bin",
              action: { label: "Undo", onSelect: () => setRestoredCount((count) => count + 1) },
            })
          }
        >
          Delete draft
        </Button>
        <Button
          variant="quiet"
          onClick={() =>
            showToast({
              tone: "danger",
              title: "Upload stopped at 61%",
              description: "The connection dropped. Your recording is safe on this device.",
              duration: 0,
            })
          }
        >
          Interrupt upload
        </Button>
      </div>
      <p className="pzd-ov-note" aria-live="polite">
        {restoredCount > 0
          ? `Drafts restored with Undo: ${restoredCount}.`
          : "Hover or focus a toast to keep it on screen."}
      </p>
    </>
  );
}

export function AlertDemo() {
  return (
    <div className="pzd-ov-stack">
      <Alert title="Transcripts take about ten minutes">You can keep editing while we work on this one.</Alert>
      <Alert tone="primary" title="Guest release form signed">
        Mei Tanaka approved the final cut, so the episode is clear to publish.
      </Alert>
      <Alert
        tone="danger"
        title="Audio is clipping on track 2"
        actions={
          <>
            <Button size="sm" variant="danger">
              Lower the gain
            </Button>
            <Button size="sm" variant="quiet">
              Listen at 14:32
            </Button>
          </>
        }
      >
        Peaks reach 0 dB between 14:32 and 15:10. Lower the gain or re-record that section.
      </Alert>
    </div>
  );
}

export function SkeletonDemo() {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <>
      <div className="pzd-ov-guest" aria-busy={isLoading}>
        {isLoading ? (
          <>
            <Skeleton variant="circle" width={52} />
            <Skeleton lines={2} />
          </>
        ) : (
          <>
            <span className="pzd-ov-guest__initials" aria-hidden="true">
              AO
            </span>
            <div>
              <p className="pzd-ov-guest__name">Amara Okafor</p>
              <p className="pzd-ov-guest__bio">Sound designer, guest on episodes 12 and 31.</p>
            </div>
          </>
        )}
      </div>
      {isLoading ? <Skeleton variant="block" height={72} /> : null}
      <p className="pzd-ov-note">
        <Button size="sm" variant="quiet" onClick={() => setIsLoading((current) => !current)}>
          {isLoading ? "Show the loaded guest" : "Show the placeholder"}
        </Button>
      </p>
    </>
  );
}

export function ProgressRingDemo() {
  const [uploaded, setUploaded] = useState(UPLOAD_STEP_MB * 2);
  const isDone = uploaded >= UPLOAD_TOTAL_MB;

  return (
    <div className="pzd-ov-upload">
      <ProgressRing label="Upload progress for episode 49" value={uploaded} max={UPLOAD_TOTAL_MB} size={112} />
      <div>
        <p className="pzd-ov-upload__title" aria-live="polite">
          {isDone ? "Episode 49 is uploaded" : `Uploading episode 49: ${megabytes(uploaded, UPLOAD_TOTAL_MB)}`}
        </p>
        <Button
          size="sm"
          variant="quiet"
          onClick={() => setUploaded(isDone ? 0 : Math.min(UPLOAD_TOTAL_MB, uploaded + UPLOAD_STEP_MB))}
        >
          {isDone ? "Start again" : "Upload the next part"}
        </Button>
      </div>
    </div>
  );
}

export function CopyButtonDemo() {
  return (
    <div className="pzd-ov-feed">
      <code className="pzd-ov-feed__url" dir="ltr">
        {FEED_URL}
      </code>
      <CopyButton value={FEED_URL} label="Copy feed link" />
    </div>
  );
}

export function BannerDemo() {
  const [isDismissed, setIsDismissed] = useState(false);
  const [isScheduleShown, setIsScheduleShown] = useState(false);

  if (isDismissed) {
    return (
      <Button variant="quiet" onClick={() => setIsDismissed(false)}>
        Show the announcement again
      </Button>
    );
  }

  return (
    <>
      <Banner
        label="Tideline announcement"
        onDismiss={() => setIsDismissed(true)}
        action={
          <Button
            size="sm"
            variant="quiet"
            aria-expanded={isScheduleShown}
            onClick={() => setIsScheduleShown((current) => !current)}
          >
            See the maintenance window
          </Button>
        }
      >
        Uploads pause for maintenance this Sunday morning. Episodes already scheduled will still go out on time.
      </Banner>
      {isScheduleShown ? (
        <p className="pzd-ov-note">Sunday, 06:00 to 06:40 UTC. Recording and editing stay available.</p>
      ) : null}
    </>
  );
}
