"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { FocusEvent, ReactNode } from "react";
import Box from "@mui/material/Box";
import Grow from "@mui/material/Grow";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import type { SxProps, Theme } from "@mui/material/styles";

import { Button } from "./Button";
import { OverlayIcon } from "./OverlayParts";
import type { OverlayGlyph } from "./OverlayParts";
import { pz } from "./theme";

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
  sx?: SxProps<Theme>;
};

type ToastRecord = ToastOptions & { id: number; isLeaving: boolean };
type ShowToast = (options: ToastOptions) => void;

const DEFAULT_DURATION_MS = 6000;
const EXIT_MS = 260;
const TONE_GLYPHS: Record<ToastTone, OverlayGlyph> = { neutral: "info", success: "check", danger: "warning" };
const TONE_COLOUR: Record<ToastTone, string> = { neutral: pz.inkSoft, success: pz.ok, danger: pz.danger };
const glyph = { inlineSize: 22, blockSize: 22, flex: "none", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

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

function ToastItem({ toast, isPaused, dismissLabel, onDismiss, onRemove }: ToastItemProps) {
  const { id, isLeaving, tone = "neutral", action, duration = 0 } = toast;

  useEffect(() => {
    if (isPaused || isLeaving || duration <= 0) return;
    const timer = window.setTimeout(() => onDismiss(id), duration);
    return () => window.clearTimeout(timer);
  }, [id, isPaused, isLeaving, duration, onDismiss]);

  return (
    <Grow in={!isLeaving} appear timeout={EXIT_MS} onExited={() => onRemove(id)} style={{ transformOrigin: "bottom right" }}>
      <Box component="li">
        <Paper
          elevation={8}
          role={tone === "danger" ? "alert" : undefined}
          data-tone={tone}
          sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, p: "14px 8px 14px 16px", borderRadius: pz.radiusControl, boxShadow: `inset 0 0 0 1px ${pz.line}, ${pz.shadow}` }}
        >
          <Box component="span" sx={{ display: "flex", mt: "1px", color: TONE_COLOUR[tone], "& svg": glyph }}>
            <OverlayIcon glyph={TONE_GLYPHS[tone]} />
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box component="p" dir="auto" sx={{ m: 0, font: `700 15px/1.35 ${pz.fontBody}` }}>
              {toast.title}
            </Box>
            {toast.description ? (
              <Box component="p" dir="auto" sx={{ m: "4px 0 0", fontSize: 14, lineHeight: 1.45, color: pz.inkSoft }}>
                {toast.description}
              </Box>
            ) : null}
            {action ? (
              <Button
                variant="quiet"
                size="sm"
                sx={{ mt: 1.25 }}
                onClick={() => {
                  action.onSelect();
                  onDismiss(id);
                }}
              >
                {action.label}
              </Button>
            ) : null}
          </Box>
          <IconButton aria-label={`${dismissLabel}: ${toast.title}`} onClick={() => onDismiss(id)} sx={{ inlineSize: 36, blockSize: 36, "& svg": { ...glyph, inlineSize: 18, blockSize: 18, strokeWidth: 2 } }}>
            <OverlayIcon glyph="close" />
          </IconButton>
        </Paper>
      </Box>
    </Grow>
  );
}

/** Holds the toast stack for everything inside it. Timers pause while the stack is hovered or focused. */
export function ToastProvider({ children, label = "Notifications", dismissLabel = "Dismiss", duration = DEFAULT_DURATION_MS, className, sx }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ReadonlyArray<ToastRecord>>([]);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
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

  const onBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setIsFocused(false);
  };

  return (
    <ToastContext.Provider value={show}>
      {children}
      <Box
        component="section"
        aria-label={label}
        className={className}
        onPointerEnter={() => setIsHovered(true)}
        onPointerLeave={() => setIsHovered(false)}
        onFocus={() => setIsFocused(true)}
        onBlur={onBlur}
        sx={[
          { position: "fixed", insetBlockEnd: 16, insetInlineEnd: 16, zIndex: (theme) => theme.zIndex.snackbar, inlineSize: "min(380px, calc(100vw - 32px))" },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      >
        <Box component="ol" aria-live="polite" aria-relevant="additions text" sx={{ display: "grid", gap: 1, listStyle: "none", m: 0, p: 0 }}>
          {toasts.map((toast) => (
            <ToastItem key={toast.id} toast={toast} isPaused={isHovered || isFocused} dismissLabel={dismissLabel} onDismiss={dismiss} onRemove={remove} />
          ))}
        </Box>
      </Box>
    </ToastContext.Provider>
  );
}
