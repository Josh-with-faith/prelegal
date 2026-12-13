"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useEscape } from "@/lib/useEscape";

export default function UserMenu({ onOpenDocuments }: { onOpenDocuments: () => void }) {
  const { user, signout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useEscape(close, open);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && close();
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open, close]);

  if (!user) return null;
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50"
      >
        <span className="max-w-[12rem] truncate">{user.email}</span>
        <span aria-hidden>▾</span>
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-40 mt-1 w-48 rounded border border-zinc-200 bg-white py-1 shadow-lg">
          <button
            role="menuitem"
            className="block w-full px-4 py-2 text-left text-sm hover:bg-zinc-100"
            onClick={() => {
              close();
              onOpenDocuments();
            }}
          >
            My documents
          </button>
          <button
            role="menuitem"
            className="block w-full px-4 py-2 text-left text-sm hover:bg-zinc-100"
            onClick={async () => {
              close();
              await signout();
            }}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
