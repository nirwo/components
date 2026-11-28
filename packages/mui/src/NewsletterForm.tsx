// Copied from packages/react/src/NewsletterForm.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useId, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";

import { Button } from "./Button";
import { cx } from "./cx";

type SubmitState = { status: "idle" | "pending" | "success" | "error"; message: string };

const IDLE: SubmitState = { status: "idle", message: "" };

export type NewsletterFormProps = {
  /** Called with the trimmed address. Return a promise to show a pending state; reject or throw to show the error. */
  onSubscribe: (email: string) => void | Promise<void>;
  label?: string;
  placeholder?: string;
  submitLabel?: string;
  pendingLabel?: string;
  /** Consent line under the field: what will be sent and how to stop it. */
  hint?: ReactNode;
  successMessage?: string;
  errorMessage?: string;
  invalidMessage?: string;
  className?: string;
};

/** Email capture with a consent line. Success and failure are shown beside the field and announced. */
export function NewsletterForm({
  onSubscribe,
  label = "Email address",
  placeholder,
  submitLabel = "Subscribe",
  pendingLabel = "Subscribing…",
  hint,
  successMessage = "You are subscribed. Check your inbox to confirm.",
  errorMessage = "We could not subscribe you. Check your connection and try again.",
  invalidMessage = "Enter an email address like name@example.com.",
  className,
}: NewsletterFormProps) {
  const baseId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState(IDLE);
  const isPending = state.status === "pending";
  const hintId = hint ? `${baseId}-hint` : "";
  const statusId = `${baseId}-status`;

  const fail = (message: string) => {
    setState({ status: "error", message });
    inputRef.current?.focus();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = inputRef.current;
    if (!input || isPending) return;
    const email = input.value.trim();
    if (!email || !input.validity.valid) return fail(invalidMessage);
    setState({ status: "pending", message: "" });
    try {
      await onSubscribe(email);
      input.value = "";
      setState({ status: "success", message: successMessage });
    } catch {
      fail(errorMessage);
    }
  };

  return (
    <div className={cx("pz-section", "pz-newsletter", className)}>
      <form className="pz-newsletter__form" noValidate onSubmit={handleSubmit}>
        <label className="pz-label" htmlFor={`${baseId}-email`}>
          {label}
        </label>
        <div className="pz-newsletter__row">
          <input
            ref={inputRef}
            id={`${baseId}-email`}
            className="pz-field__input pz-newsletter__input"
            type="email"
            name="email"
            autoComplete="email"
            dir="auto"
            required
            placeholder={placeholder}
            aria-invalid={state.status === "error" ? true : undefined}
            aria-describedby={`${hintId} ${statusId}`.trim()}
          />
          <Button type="submit" className="pz-newsletter__submit" aria-disabled={isPending}>
            {isPending ? pendingLabel : submitLabel}
          </Button>
        </div>
        {hint ? (
          <p id={hintId} className="pz-hint">
            {hint}
          </p>
        ) : null}
        <p id={statusId} className="pz-newsletter__status" role="status" data-state={state.status}>
          {state.status === "success" ? <span className="pz-mark" data-included="true" aria-hidden="true" /> : null}
          {state.message}
        </p>
      </form>
    </div>
  );
}
