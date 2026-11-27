"use client";

import { useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import { cx } from "./cx";
import { useModal } from "./useModal";

export type Command = { id: string; label: string; hint?: string };

export type CommandPaletteProps = {
  open: boolean;
  onClose: () => void;
  /** Accessible name, e.g. "Commands". */
  label: string;
  commands: ReadonlyArray<Command>;
  onRun: (id: string) => void;
  placeholder?: string;
  className?: string;
};

/** Type to filter a list of actions, then run one with Enter. */
export function CommandPalette({
  open,
  onClose,
  label,
  commands,
  onRun,
  placeholder = "Type a command",
  className,
}: CommandPaletteProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const listId = useId();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  useModal(ref, open);

  const needle = query.trim().toLowerCase();
  const matches = commands.filter((command) => command.label.toLowerCase().includes(needle));
  const activeIndex = Math.min(cursor, matches.length - 1);
  const optionId = (index: number) => `${listId}-${index}`;

  const run = (command: Command | undefined) => {
    if (!command) return;
    onRun(command.id);
    ref.current?.close();
  };

  const move = (step: number) => {
    if (matches.length === 0) return;
    const next = (activeIndex + step + matches.length) % matches.length;
    setCursor(next);
    document.getElementById(optionId(next))?.scrollIntoView({ block: "nearest" });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") move(1);
    else if (event.key === "ArrowUp") move(-1);
    else if (event.key === "Enter") run(matches[activeIndex]);
    else return;
    event.preventDefault();
  };

  return (
    <dialog
      ref={ref}
      className={cx("pz-dialog pz-palette", className)}
      aria-label={label}
      onClose={() => {
        setQuery("");
        setCursor(0);
        onClose();
      }}
    >
      <input
        className="pz-palette__input"
        role="combobox"
        aria-label={label}
        aria-expanded="true"
        aria-controls={listId}
        aria-activedescendant={matches.length ? optionId(activeIndex) : undefined}
        aria-autocomplete="list"
        autoComplete="off"
        placeholder={placeholder}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setCursor(0);
        }}
        onKeyDown={onKeyDown}
      />
      <ul id={listId} role="listbox" aria-label={label} className="pz-palette__list" hidden={matches.length === 0}>
        {matches.map((command, index) => (
          <li
            key={command.id}
            id={optionId(index)}
            role="option"
            aria-selected={index === activeIndex}
            className="pz-palette__option"
            onPointerMove={() => setCursor(index)}
            onClick={() => run(command)}
          >
            {command.label}
            {command.hint ? <span className="pz-palette__hint">{command.hint}</span> : null}
          </li>
        ))}
      </ul>
      {matches.length === 0 ? (
        <p className="pz-palette__empty" role="status">
          No command matches “{query.trim()}”. Try a shorter word.
        </p>
      ) : null}
    </dialog>
  );
}
