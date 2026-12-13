"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth";

type Props = { disabled: boolean; onSave: () => Promise<void>; onNeedAuth: () => void };

export default function SaveDocumentButton({ disabled, onSave, onNeedAuth }: Props) {
  const { user } = useAuth();
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  async function click() {
    if (!user) return onNeedAuth();
    setStatus("saving");
    try {
      await onSave();
      setStatus("saved");
      setTimeout(() => setStatus("idle"), 2000);
    } catch {
      setStatus("error");
    }
  }

  const label = { idle: "Save", saving: "Saving…", saved: "Saved ✓", error: "Save failed – retry" }[status];
  return (
    <button
      type="button"
      onClick={click}
      disabled={disabled || status === "saving"}
      title={user ? undefined : "Sign in to save your document"}
      className="hk-btn hk-btn-primary"
    >
      {label}
    </button>
  );
}
