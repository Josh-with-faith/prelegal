"use client";

import type { ReactNode } from "react";
import { useEscape } from "@/lib/useEscape";

export default function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEscape(onClose);
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm print:hidden"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div role="dialog" aria-modal="true" aria-label={title} className="hk-panel hk-panel-solid w-full max-w-md p-7">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="hk-heading text-xl">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="hk-muted text-2xl leading-none hover:text-[#ece7d9]">
            ×
          </button>
        </div>
        <div className="hk-rule mb-5"><span /></div>
        {children}
      </div>
    </div>
  );
}
