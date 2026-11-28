// Copied from packages/react/src/MediaCard.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import type { ReactNode } from "react";

import { cx } from "./cx";

export type MediaCardProps = {
  /** Artwork, a player preview or any other node. Treated as decoration: the title names the card. */
  media?: ReactNode;
  title: string;
  /** Where the card goes. The title is the link and its hit area covers the whole card. */
  href: string;
  description?: string;
  /** One short line such as a date or a duration. */
  meta?: ReactNode;
  /** A separate control, such as a save button. It sits above the card link, never inside it. */
  action?: ReactNode;
  headingLevel?: 2 | 3 | 4;
  className?: string;
};

/** Card for a piece of content. The whole card opens it, and one extra action can sit on top. */
export function MediaCard({
  media,
  title,
  href,
  description,
  meta,
  action,
  headingLevel = 3,
  className,
}: MediaCardProps) {
  const Heading = `h${headingLevel}` as const;

  return (
    <article className={cx("pz-media", className)}>
      {media ? <div className="pz-media__slot">{media}</div> : null}
      <div className="pz-media__body">
        <Heading className="pz-media__title">
          <a className="pz-media__link" href={href} dir="auto">
            {title}
          </a>
        </Heading>
        {description ? (
          <p className="pz-media__description" dir="auto">
            {description}
          </p>
        ) : null}
        {meta || action ? (
          <div className="pz-media__foot">
            {meta ? <p className="pz-media__meta">{meta}</p> : null}
            {action ? <div className="pz-media__action">{action}</div> : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}
