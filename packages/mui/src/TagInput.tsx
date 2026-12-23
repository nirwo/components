"use client";

import { useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import FormControl from "@mui/material/FormControl";
import FormHelperText from "@mui/material/FormHelperText";
import InputBase from "@mui/material/InputBase";
import type { SxProps, Theme } from "@mui/material/styles";

import { Label, RemoveButton, srOnly } from "./parts";
import { mix, pz } from "./theme";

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
  sx?: SxProps<Theme>;
};

const normalise = (tag: string) => tag.trim().toLocaleLowerCase();

/** Free-form labels as MUI Chips. Enter or a comma adds one, Backspace in the empty box removes the last. */
export function TagInput({ label, value, defaultValue, onValueChange, placeholder, hint, error, maxTags = Number.POSITIVE_INFINITY, className, sx }: TagInputProps) {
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

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Backspace" && draft === "" && tags.length > 0) return remove(tags.length - 1);
    const isAddKey = event.key === "Enter" || event.key === SEPARATOR;
    if (!isAddKey || draft.trim() === "") return;
    event.preventDefault();
    add(draft);
  };

  return (
    <FormControl className={className} sx={sx} fullWidth error={Boolean(error)}>
      <Label htmlFor={id}>{label}</Label>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 0.75,
          mt: 1,
          p: "6px 8px",
          minHeight: 48,
          borderRadius: pz.radiusControl,
          background: pz.surface,
          boxShadow: `inset 0 0 0 1px ${error ? pz.danger : pz.lineStrong}`,
          "&:focus-within": { boxShadow: `inset 0 0 0 2px ${pz.primary}` },
        }}
      >
        {tags.length > 0 ? (
          <Box component="ul" aria-label={`${label}, ${tags.length} added`} sx={{ display: "contents", listStyle: "none", m: 0, p: 0 }}>
            {tags.map((tag, index) => (
              <Box component="li" key={tag}>
                <Chip
                  label={<span dir="auto">{tag}</span>}
                  onDelete={() => remove(index)}
                  deleteIcon={<RemoveButton label={`Remove ${tag}`} />}
                  tabIndex={-1}
                  sx={{ background: mix(pz.primary, 14, pz.surface), color: pz.ink }}
                />
              </Box>
            ))}
          </Box>
        ) : null}
        <InputBase
          id={id}
          inputRef={inputRef}
          value={draft}
          placeholder={tags.length === 0 ? placeholder : undefined}
          onChange={(event) => (event.target.value.includes(SEPARATOR) ? add(event.target.value) : setDraft(event.target.value))}
          onKeyDown={onKeyDown}
          onBlur={() => draft.trim() !== "" && add(draft)}
          sx={{ flex: 1, minWidth: 120, px: 0.75 }}
          slotProps={{ input: { dir: "auto", enterKeyHint: "done", "aria-invalid": error ? true : undefined, "aria-describedby": noteId } }}
        />
      </Box>
      {note ? <FormHelperText id={noteId}>{note}</FormHelperText> : null}
      <Box component="p" role="status" sx={srOnly}>
        {status}
      </Box>
    </FormControl>
  );
}
