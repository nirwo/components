/** One choice in a `Segmented` control. */
export interface SegmentedOption<T extends string = string> {
  value: T;
  label: string;
}

/** One button in a `Dock`. Its icon is the slot named after `id`. */
export interface DockItem {
  id: string;
  label: string;
}

/** One action in a `CommandPalette`. `hint` is short trailing text such as a shortcut. */
export interface Command {
  id: string;
  label: string;
  hint?: string;
}

/** One step on an `OrbitTimeline`. `detail` shows in the centre while the step is chosen. */
export interface OrbitStep {
  id: string;
  label: string;
  detail?: string;
}

/** One face in an `AvatarStack`. Without `src` the person's initials are shown. */
export interface Person {
  name: string;
  src?: string;
}
