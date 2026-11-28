import type { ReactNode } from "react";

export type DemoBlockProps = {
  /** Component name, shown as the heading. */
  title: string;
  /** One plain sentence on what it is for. */
  note?: string;
  /** Span the full row instead of one column. */
  isWide?: boolean;
  children: ReactNode;
};

/** Frame for one component on the showcase page. */
export function DemoBlock({ title, note, isWide = false, children }: DemoBlockProps) {
  return (
    <article className="pzp-demo" data-wide={isWide ? "" : undefined}>
      <h3 className="pzp-h3">{title}</h3>
      {note ? <p className="pzp-copy">{note}</p> : null}
      <div className="pzp-demo__stage">{children}</div>
    </article>
  );
}
