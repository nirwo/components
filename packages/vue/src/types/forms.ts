/** One choice of a Select. */
export interface SelectOption {
  value: string;
  label: string;
  isDisabled?: boolean;
}

/** One card of RadioCards. */
export interface RadioCardOption<T extends string = string> {
  value: T;
  title: string;
  description?: string;
  /** Short extra fact shown beside the title, e.g. a price. */
  meta?: string;
  isDisabled?: boolean;
}

/** Score for PasswordField's meter; 0 is weakest, 4 strongest. */
export type PasswordStrength = 0 | 1 | 2 | 3 | 4;

/** Five names for the scores 0 to 4. */
export type PasswordStrengthLabels = readonly [string, string, string, string, string];
