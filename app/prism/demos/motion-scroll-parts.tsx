import type { CSSProperties, ReactNode } from "react";

import { Badge } from "@prism/react";

const HOST_TRACK = [38, 64, 82, 46, 28, 70, 92, 58, 34, 20, 48, 76, 88, 52, 30, 62, 80, 44, 26, 56, 72, 40];
const GUEST_TRACK = [20, 28, 44, 72, 86, 60, 32, 24, 52, 78, 90, 66, 38, 22, 46, 68, 84, 50, 30, 58, 74, 36];
const ROOM_TRACK = [14, 18, 22, 16, 12, 20, 26, 18, 14, 10, 16, 22, 24, 18, 12, 16, 20, 14, 10, 18, 22, 16];
const RAW_TAKE = [52, 78, 8, 6, 8, 64, 88, 46, 6, 8, 6, 8, 70, 84, 40, 8, 6, 58, 90, 62, 8, 6];
const CLEAN_TAKE = [52, 78, 64, 88, 46, 70, 84, 40, 58, 90, 62, 48, 76, 82, 54, 68];
const SILENCE_LEVEL = 10;

const DESTINATIONS = ["Apple Podcasts", "Spotify", "Pocket Casts", "Your RSS feed"];

/** A strip of level bars. Purely a drawing: the text beside it says what it shows. */
export function Waveform({ levels, tone }: { levels: ReadonlyArray<number>; tone?: "spark" | "quiet" }) {
  return (
    <span className="pzp-ms-wave" data-tone={tone} aria-hidden="true">
      {levels.map((level, index) => (
        <span
          key={index}
          data-silent={level < SILENCE_LEVEL ? "" : undefined}
          style={{ "--pzp-level": `${level}%` } as CSSProperties}
        />
      ))}
    </span>
  );
}

function MediaCard({ title, badge, children }: { title: string; badge: string; children: ReactNode }) {
  return (
    <div className="pzp-ms-card">
      <div className="pzp-ms-card__head">
        <strong>{title}</strong>
        <Badge tone="primary">{badge}</Badge>
      </div>
      {children}
    </div>
  );
}

function Track({ name, levels }: { name: string; levels: ReadonlyArray<number> }) {
  return (
    <div className="pzp-ms-track">
      <span>{name}</span>
      <Waveform levels={levels} />
    </div>
  );
}

export function RecordMedia() {
  return (
    <MediaCard title="Episode 48 session" badge="Recording 12:04">
      <Track name="Amara" levels={HOST_TRACK} />
      <Track name="Jonas" levels={GUEST_TRACK} />
      <Track name="Room" levels={ROOM_TRACK} />
    </MediaCard>
  );
}

export function CleanMedia() {
  return (
    <MediaCard title="Silence trim" badge="4 min 12 s removed">
      <p className="pzp-ms-caption">Raw take, 41 minutes</p>
      <Waveform levels={RAW_TAKE} tone="quiet" />
      <p className="pzp-ms-caption">Cleaned, 36 min 48 s</p>
      <Waveform levels={CLEAN_TAKE} tone="spark" />
    </MediaCard>
  );
}

export function TranscriptMedia() {
  return (
    <MediaCard title="Transcript" badge="6,412 words">
      <p className="pzp-ms-line">
        <b>Amara</b> So the rule is simple. <del>Um, you know,</del> nobody edits on a Friday.
      </p>
      <p className="pzp-ms-line">
        <b>Jonas</b> And the show still ships <mark>every single week</mark>, which surprised all of us.
      </p>
      <p className="pzp-ms-line">
        <b>Amara</b> <del>Like I said,</del> the trick was cutting the meetings, not the audio.
      </p>
    </MediaCard>
  );
}

export function PublishMedia() {
  return (
    <MediaCard title="Publish" badge="Thursday 07:00">
      <ul className="pzp-ms-checks">
        {DESTINATIONS.map((destination) => (
          <li key={destination}>
            <span aria-hidden="true" />
            {destination}
          </li>
        ))}
      </ul>
    </MediaCard>
  );
}

export const HERO_WAVE = HOST_TRACK;
