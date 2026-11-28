export type ToastTone = "neutral" | "success" | "danger";

export interface ToastOptions {
  title: string;
  description?: string;
  tone?: ToastTone;
  /** One follow-up, e.g. "Undo". Selecting it also dismisses the toast. */
  action?: { label: string; onSelect: () => void };
  /** Milliseconds before it leaves by itself. 0 keeps it until dismissed. */
  duration?: number;
}

/** What `useToast()` returns: call it from event handlers to show a toast. */
export type ShowToast = (options: ToastOptions) => void;

export type AlertTone = "neutral" | "primary" | "danger";

/** The looks of the Button that Popover and CopyButton render as their trigger. */
export type OverlayButtonVariant = "primary" | "spark" | "quiet" | "glass" | "danger";
export type OverlayButtonSize = "md" | "sm";

/** Turns a value and its maximum into the text ProgressRing shows and announces. */
export type ProgressRingFormat = (value: number, max: number) => string;
