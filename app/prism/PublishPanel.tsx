"use client";

import { useState } from "react";

import { Badge, Button, Checkbox, Dialog, Field, Meter, Segmented, Slider, Surface, Switch } from "@prism/react";

const VISIBILITY = [
  { value: "public", label: "Public" },
  { value: "members", label: "Members" },
  { value: "private", label: "Private" },
] as const;

/** A realistic form that uses most of the kit at once. */
export function PublishPanel() {
  const [title, setTitle] = useState("Why small teams ship faster");
  const [isPublished, setIsPublished] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const titleError = title.trim() ? undefined : "Add a title before you publish.";

  return (
    <Surface className="pzp-panel">
      <div className="pzp-row">
        <h2 className="pzp-h2">Episode 48</h2>
        {isPublished ? <Badge tone="spark">Published</Badge> : <Badge tone="primary">Draft</Badge>}
      </div>
      <Field
        label="Title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        hint="Shown in podcast apps."
        error={titleError}
      />
      <Segmented label="Who can listen" options={VISIBILITY} defaultValue="members" />
      <Slider label="Loudness target" min={-24} max={-12} defaultValue={-16} format={(value) => `${value} LUFS`} />
      <div className="pzp-stack">
        <Switch label="Trim silences" defaultChecked />
        <Checkbox label="Contains explicit language" />
      </div>
      <Meter label="Storage" value={462} max={500} valueText="462 of 500 MB" />
      <div className="pzp-actions">
        <Button variant="quiet" onClick={() => setIsConfirming(true)}>
          Delete episode
        </Button>
        <Button disabled={Boolean(titleError) || isPublished} onClick={() => setIsPublished(true)}>
          Publish
        </Button>
      </div>
      <Dialog
        open={isConfirming}
        onClose={() => setIsConfirming(false)}
        title="Delete episode 48?"
        actions={
          <>
            <Button variant="quiet" onClick={() => setIsConfirming(false)}>
              Keep episode
            </Button>
            <Button variant="danger" onClick={() => setIsConfirming(false)}>
              Delete episode
            </Button>
          </>
        }
      >
        The audio and its listener stats are removed for everyone. This cannot be undone.
      </Dialog>
    </Surface>
  );
}
