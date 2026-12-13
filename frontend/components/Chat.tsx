"use client";

import { useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api";
import { sendChat, type ChatResult, type ChatMessage } from "@/lib/chat";
import type { Values } from "@/lib/documents";

type Props = {
  messages: ChatMessage[];
  onMessages: (m: ChatMessage[]) => void;
  document: string | null;
  values: Values;
  onResult: (r: ChatResult) => void;
  onSessionExpired: () => void;
  canDownload: boolean;
};

export default function Chat({ messages, onMessages, document: doc, values, onResult, onSessionExpired, canDownload }: Props) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: "end" });
  }, [messages, busy]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const content = text.trim();
    if (!content || busy) return;
    const next: ChatMessage[] = [...messages, { role: "user", content }];
    onMessages(next);
    setText("");
    setError("");
    setBusy(true);
    try {
      const res = await sendChat(next, doc, values);
      onMessages([...next, { role: "assistant", content: res.reply }]);
      onResult(res);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return onSessionExpired();
      setError("The AI assistant is unavailable. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="hk-panel flex min-w-0 h-[calc(100vh-11rem)] min-h-[28rem] flex-col p-4 print:hidden">
      <div className="flex-1 space-y-3 overflow-y-auto pr-1" aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <p className={`hk-bubble ${m.role === "user" ? "hk-bubble-user" : "hk-bubble-assistant"}`}>
              {m.content}
            </p>
          </div>
        ))}
        {busy && <p className="hk-muted italic">Thinking…</p>}
        {error && <p role="alert" className="text-[#ff8a80]">{error}</p>}
        <div ref={endRef} />
      </div>

      <form onSubmit={submit} className="mt-4 flex gap-2">
        <input
          className="hk-input flex-1"
          placeholder="Type your message…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Message"
        />
        <button
          type="submit"
          disabled={busy || !text.trim()}
          className="hk-btn hk-btn-primary"
        >
          Send
        </button>
      </form>

      <button
        type="button"
        onClick={() => window.print()}
        disabled={!canDownload}
        className="hk-btn hk-btn-soul mt-3 w-full py-2.5"
      >
        Download PDF
      </button>
      <p className="hk-muted mt-1 text-sm">Opens the print dialog; choose “Save as PDF” as the destination.</p>
    </section>
  );
}
