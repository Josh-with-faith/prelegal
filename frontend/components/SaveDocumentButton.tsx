"use client";

import { useState } from "react";

type Props = { disabled: boolean; onSave: () => Promise<void> };

export default function SaveDocumentButton({ disabled, onSave }: Props) {
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  async function click() {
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
      className="hk-btn hk-btn-primary"
    >
      {label}
    </button>
  );
}
