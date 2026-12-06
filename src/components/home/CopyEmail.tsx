"use client";

import { useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

/** Copies the address to the clipboard and says so out loud for screen readers. */
export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("failed");
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2600);
  }

  return (
    <>
      <button type="button" onClick={copy} className="btn btn-ghost">
        {state === "copied" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        {state === "copied" ? "Copied" : "Copy address"}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {state === "copied" ? "Email address copied to the clipboard." : state === "failed" ? "Could not copy. Select the address and copy it manually." : ""}
      </span>
      {state === "failed" ? (
        <span className="label basis-full text-link" aria-hidden="true">
          Copy failed &mdash; select the address above instead.
        </span>
      ) : null}
    </>
  );
}
