// Copied from packages/react/src/TestimonialWall.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import { useId } from "react";
import type { ReactNode } from "react";

import { cx } from "./cx";

export type Testimonial = {
  id: string;
  quote: ReactNode;
  name: string;
  role?: string;
  /** Small portrait or initials shown beside the name. */
  avatar?: ReactNode;
  /** Set the quote larger and place it first. Use on one quote. */
  isFeatured?: boolean;
};

export type TestimonialWallProps = {
  heading: string;
  lede?: ReactNode;
  testimonials: ReadonlyArray<Testimonial>;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
};

function Quote({ testimonial }: { testimonial: Testimonial }) {
  return (
    <figure className="pz-quotes__item" data-featured={testimonial.isFeatured ? "" : undefined}>
      <blockquote className="pz-quotes__quote" dir="auto">
        {testimonial.quote}
      </blockquote>
      <figcaption className="pz-quotes__by">
        {testimonial.avatar}
        <span>
          <span className="pz-quotes__name" dir="auto">
            {testimonial.name}
          </span>
          {testimonial.role ? <span className="pz-quotes__role">{testimonial.role}</span> : null}
        </span>
      </figcaption>
    </figure>
  );
}

/** What customers say, flowing down columns of uneven height, with one quote given the loudest voice. */
export function TestimonialWall({ heading, lede, testimonials, headingLevel = 2, className }: TestimonialWallProps) {
  const titleId = useId();
  const HeadingTag = `h${headingLevel}` as const;
  const featured = testimonials.filter((testimonial) => testimonial.isFeatured);
  const others = testimonials.filter((testimonial) => !testimonial.isFeatured);

  return (
    <section className={cx("pz-section", "pz-quotes", className)} aria-labelledby={titleId}>
      <HeadingTag id={titleId} className="pz-section__title">
        {heading}
      </HeadingTag>
      {lede ? <p className="pz-section__lede">{lede}</p> : null}
      <div className="pz-quotes__wall">
        {[...featured, ...others].map((testimonial) => (
          <Quote key={testimonial.id} testimonial={testimonial} />
        ))}
      </div>
    </section>
  );
}
