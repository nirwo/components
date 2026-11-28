const INITIALS_LENGTH = 2;

/** First letters of the first two words of a name, in capitals: "Priya Nair" gives "PN". */
export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, INITIALS_LENGTH)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}
