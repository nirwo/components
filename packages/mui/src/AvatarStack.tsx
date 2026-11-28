import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import type { SxProps, Theme } from "@mui/material/styles";

import { srOnly } from "./parts";
import { pz } from "./theme";

const INITIALS_LENGTH = 2;

export type Person = { name: string; src?: string };

export type AvatarStackProps = {
  /** Accessible name for the group, e.g. "Guests". */
  label: string;
  people: ReadonlyArray<Person>;
  /** Show at most this many faces, then a "+N" count. */
  max?: number;
  className?: string;
  sx?: SxProps<Theme>;
};

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, INITIALS_LENGTH)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}

const face = { inlineSize: 40, blockSize: 40, border: `3px solid ${pz.surface}`, marginInlineStart: "-10px" };

/** Overlapping MUI Avatars. People without a photo get initials on a colour derived from the hue. */
export function AvatarStack({ label, people, max = 4, className, sx }: AvatarStackProps) {
  const shown = people.slice(0, max);
  const hiddenCount = people.length - shown.length;

  return (
    <Box
      component="ul"
      aria-label={label}
      className={className}
      sx={[{ display: "flex", listStyle: "none", m: 0, p: 0, pl: "10px" }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      {shown.map((person, index) => (
        <Box component="li" key={person.name} title={person.name}>
          <Avatar
            src={person.src}
            alt=""
            sx={{
              ...face,
              background: `oklch(72% 0.13 calc(var(--pz-hue) + ${index * 47}))`,
              color: "oklch(22% 0.06 var(--pz-hue))",
            }}
          >
            <span aria-hidden="true">{initialsOf(person.name)}</span>
          </Avatar>
          <Box component="span" sx={srOnly}>
            {person.name}
          </Box>
        </Box>
      ))}
      {hiddenCount > 0 ? (
        <Box component="li">
          <Avatar sx={{ ...face, background: pz.ink, color: pz.ground }}>
            <span aria-hidden="true">+{hiddenCount}</span>
          </Avatar>
          <Box component="span" sx={srOnly}>
            and {hiddenCount} more
          </Box>
        </Box>
      ) : null}
    </Box>
  );
}
