"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { FocusEvent, ReactNode } from "react";

import { Button } from "./Button";
import { cx } from "./cx";
import { CloseButton, OverlayIcon } from "./OverlayParts";
import type { OverlayGlyph } from "./OverlayParts";

export type ToastTone = "neutral" | "success" | "danger";

export type ToastOptions = {
  title: string;
  description?: string;
  tone?: ToastTone;
  /** One follow-up, e.g. "Undo". Selecting it also dismisses the toast. */
  action?: { label: string; onSelect: () => void };
  /** Milliseconds before it leaves by itself. 0 keeps it until dismissed. */
  duration?: number;
};

export type ToastProviderProps = {
  children: ReactNode;
  /** Accessible name of the toast region. */
  label?: string;
  /** Accessible name of each toast's close button. */
  dismissLabel?: string;
  /** Default time on screen, in milliseconds. */
  duration?: number;
  className?: string;
};

type ToastRecord = ToastOptions & { id: number; isLeaving: boolean };
type ShowToast = (options: ToastOptions) => void;

const DEFAULT_DURATION_MS = 6000;
/** Must cover the exit transition in overlays.css. */
const EXIT_MS = 260;
const TONE_GLYPHS: Record<ToastTone, OverlayGlyph> = { neutral: "info", success: "check", danger: "warning" };

const ToastContext = createContext<ShowToast | null>(null);

/** Returns a function that shows a toast. Call it from event handlers inside a ToastProvider. */
export function useToast(): ShowToast {
  const show = useContext(ToastContext);
  if (!show) throw new Error("useToast must be used inside a <ToastProvider>.");
  return show;
}

type ToastItemProps = {
  toast: ToastRecord;
  isPaused: boolean;
  dismissLabel: string;
  onDismiss: (id: number) => void;
  onRemove: (id: number) => void;
};

/** Starts the auto-dismiss countdown, and removes the toast once its exit motion has played. */
function useToastTimers({ toast, isPaused, onDismiss, onRemove }: Omit<ToastItemProps, "dismissLabel">) {
  const { id, isLeaving, duration = 0 } = toast;

  useEffect(() => {
    if (!isLeaving) return;
    const timer = window.setTimeout(() => onRemove(id), EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [id, isLeaving, onRemove]);

  useEffect(() => {
    if (isPaused || isLeaving || duration <= 0) return;
    const timer = window.setTimeout(() => onDismiss(id), duration);
    return () => window.clearTimeout(timer);
  }, [id, isPaused, isLeaving, duration, onDismiss]);
}

function ToastItem({ toast, isPaused, dismissLabel, onDismiss, onRemove }: ToastItemProps) {
  const { id, isLeaving, tone = "neutral", action } = toast;

  useToastTimers({ toast, isPaused, onDismiss, onRemove });

  const selectAction = () => {
    action?.onSelect();
    onDismiss(id);
  };

  return (
    <li className="pz-toasts__item" data-state={isLeaving ? "closing" : "open"}>
      <div className="pz-toasts__clip">
        <div className="pz-toast" data-tone={tone} role={tone === "danger" ? "alert" : undefined}>
          <OverlayIcon glyph={TONE_GLYPHS[tone]} className="pz-toast__icon" />
          <div className="pz-toast__text">
            <p className="pz-toast__title" dir="auto">
              {toast.title}
            </p>
            {toast.description ? (
              <p className="pz-toast__description" dir="auto">
                {toast.description}
              </p>
            ) : null}
            {action ? (
              <Button variant="quiet" size="sm" className="pz-toast__action" onClick={selectAction}>
                {action.label}
              </Button>
            ) : null}
          </div>
          <CloseButton label={`${dismissLabel}: ${toast.title}`} onClick={() => onDismiss(id)} />
        </div>
      </div>
    </li>
  );
}

type ToastRegionProps = {
  toasts: ReadonlyArray<ToastRecord>;
  label: string;
  dismissLabel: string;
  onDismiss: (id: number) => void;
  onRemove: (id: number) => void;
  className?: string;
};

function ToastRegion({ toasts, label, dismissLabel, onDismiss, onRemove, className }: ToastRegionProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const ref = useRef<HTMLElement>(null);

  // The top layer keeps the stack above page content and clear of transformed ancestors.
  useEffect(() => {
    const region = ref.current;
    if (region && typeof region.showPopover === "function" && !region.matches(":popover-open")) region.showPopover();
  }, []);

  const onBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setIsFocused(false);
  };

  return (
    <section
      ref={ref}
      popover="manual"
      className={cx("pz-toasts", className)}
      aria-label={label}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={onBlur}
    >
      <ol className="pz-toasts__list" aria-live="polite" aria-relevant="additions text">
        {toasts.map((toast) => (
          <ToastItem
            key={toast.id}
            toast={toast}
            isPaused={isHovered || isFocused}
            dismissLabel={dismissLabel}
            onDismiss={onDismiss}
            onRemove={onRemove}
          />
        ))}
      </ol>
    </section>
  );
}

/** Holds the toast stack for everything inside it. Timers pause while the stack is hovered or focused. */
export function ToastProvider({
  children,
  label = "Notifications",
  dismissLabel = "Dismiss",
  duration = DEFAULT_DURATION_MS,
  className,
}: ToastProviderProps) {
  const [toasts, setToasts] = useState<ReadonlyArray<ToastRecord>>([]);
  const nextId = useRef(0);

  const show = useCallback<ShowToast>(
    (options) => {
      nextId.current += 1;
      // An option passed as undefined must not erase the default.
      const record = { ...options, duration: options.duration ?? duration, id: nextId.current, isLeaving: false };
      setToasts((current) => [...current, record]);
    },
    [duration],
  );
  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.map((toast) => (toast.id === id ? { ...toast, isLeaving: true } : toast)));
  }, []);
  const remove = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <ToastRegion
        toasts={toasts}
        label={label}
        dismissLabel={dismissLabel}
        onDismiss={dismiss}
        onRemove={remove}
        className={className}
      />
    </ToastContext.Provider>
  );
}
