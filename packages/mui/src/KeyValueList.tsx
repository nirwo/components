// Copied from packages/react/src/KeyValueList.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import type { ReactNode } from "react";

import { cx } from "./cx";

export type KeyValueItem = {
  label: string;
  value: ReactNode;
};

export type KeyValueListProps = {
  /** Names the list for screen readers, e.g. "Episode details". */
  label?: string;
  items: ReadonlyArray<KeyValueItem>;
  /** Shown in place of a value that is null, undefined or an empty string. */
  emptyValue?: string;
  className?: string;
};

function isMissing(value: ReactNode): boolean {
  return value === null || value === undefined || value === "";
}

/** The details of one record as label and value pairs. Side by side when there is room, stacked when not. */
export function KeyValueList({ label, items, emptyValue = "Not set", className }: KeyValueListProps) {
  return (
    <div className={cx("pz-kv", className)}>
      <dl className="pz-kv__list" aria-label={label}>
        {items.map((item) => (
          <div key={item.label} className="pz-kv__row">
            <dt className="pz-kv__label">{item.label}</dt>
            <dd className="pz-kv__value" data-missing={isMissing(item.value) ? "" : undefined}>
              {isMissing(item.value) ? emptyValue : item.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
