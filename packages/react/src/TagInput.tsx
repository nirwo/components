"use client";

import { useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import { cx } from "./cx";

const SEPARATOR = ",";

export type TagInputProps = {
  label: string;
  value?: ReadonlyArray<string>;
  defaultValue?: ReadonlyArray<string>;
  onValueChange?: (tags: string[]) => void;
  placeholder?: string;
  hint?: string;
  /** When set, replaces the hint and marks the input invalid. */
  error?: string;
  /** Stop accepting tags once this many exist. */
  maxTags?: number;
  className?: string;
};

const normalise = (tag: string) => tag.trim().toLocaleLowerCase();

/** Free-form labels. Enter or a comma adds one, Backspace in the empty box removes the last. */
export function TagInput({
  label,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  hint,
  error,
  maxTags = Number.POSITIVE_INFINITY,
  className,
}: TagInputProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [inner, setInner] = useState<ReadonlyArray<string>>(defaultValue ?? []);
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState("");
  const tags = value ?? inner;
  const note = error ?? hint;
  const noteId = note ? `${id}-note` : undefined;

  const commit = (next: string[], message: string) => {
    setInner(next);
    setStatus(message);
    onValueChange?.(next);
  };

  /** Adds every new, non-empty piece of the text and reports what was skipped. */
  const add = (text: string) => {
    const next = [...tags];
    const skipped: string[] = [];
    for (const piece of text.split(SEPARATOR).map((part) => part.trim()).filter(Boolean)) {
      const isDuplicate = next.some((tag) => normalise(tag) === normalise(piece));
      if (isDuplicate || next.length >= maxTags) skipped.push(piece);
      else next.push(piece);
    }
    setDraft("");
    if (next.length === tags.length && skipped.length === 0) return;
    const added = next.slice(tags.length);
    const addedText = added.length > 0 ? `Added ${added.join(", ")}. ` : "";
    const skippedText = skipped.length > 0 ? `Not added: ${skipped.join(", ")} (already there or the list is full).` : "";
    commit(next, addedText + skippedText);
  };

  const remove = (index: number) => {
    commit(tags.filter((_, position) => position !== index), `Removed ${tags[index]}.`);
    inputRef.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Backspace" && draft === "" && tags.length > 0) return remove(tags.length - 1);
    const isAddKey = event.key === "Enter" || event.key === SEPARATOR;
    if (!isAddKey || draft.trim() === "") return;
    event.preventDefault();
    add(draft);
  };

  return (
    <div className={cx("pz-tags", className)}>
      <label className="pz-label" htmlFor={id}>
        {label}
      </label>
      <div className="pz-tags__box" data-invalid={error ? "" : undefined}>
        {tags.length > 0 ? (
          <ul className="pz-tags__list" aria-label={`${label}, ${tags.length} added`}>
            {tags.map((tag, index) => (
              <li key={tag} className="pz-tags__tag">
                <span className="pz-tags__text" dir="auto">
                  {tag}
                </span>
                <button type="button" className="pz-tags__remove" aria-label={`Remove ${tag}`} onClick={() => remove(index)}>
                  <span className="pz-tags__cross" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <input
          id={id}
          ref={inputRef}
          className="pz-tags__input"
          type="text"
          dir="auto"
          enterKeyHint="done"
          placeholder={tags.length === 0 ? placeholder : undefined}
          value={draft}
          aria-invalid={error ? true : undefined}
          aria-describedby={noteId}
          onChange={(event) => (event.target.value.includes(SEPARATOR) ? add(event.target.value) : setDraft(event.target.value))}
          onKeyDown={onKeyDown}
          onBlur={() => draft.trim() !== "" && add(draft)}
        />
      </div>
      {note ? (
        <p id={noteId} className="pz-hint" data-error={error ? "" : undefined}>
          {note}
        </p>
      ) : null}
      <p className="pz-sr" role="status">
        {status}
      </p>
    </div>
  );
}
