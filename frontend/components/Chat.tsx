"use client";

import { useEffect, useRef, useState } from "react";
import { GREETING, sendChat, type ChatResult, type ChatMessage } from "@/lib/chat";
import type { Values } from "@/lib/documents";

type Props = { document: string | null; values: Values; onResult: (r: ChatResult) => void; canDownload: boolean };

export default function Chat({ document: doc, values, onResult, canDownload }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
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
    setMessages(next);
    setText("");
    setError("");
    setBusy(true);
    try {
      const res = await sendChat(next, doc, values);
      setMessages([...next, { role: "assistant", content: res.reply }]);
      onResult(res);
    } catch {
      setError("The AI assistant is unavailable. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="flex h-[calc(100vh-3rem)] flex-col print:hidden">
      <header className="mb-3">
        <h1 className="text-2xl font-bold text-[#032147]">Prelegal</h1>
        <p className="text-sm text-[#888888]">Chat with the assistant; your agreement appears on the right.</p>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto rounded border border-zinc-200 bg-zinc-50 p-3" aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <p
              className={`max-w-[85%] whitespace-pre-wrap rounded-lg px-3 py-2 text-sm ${
                m.role === "user" ? "bg-[#209dd7] text-white" : "bg-white text-zinc-900 shadow-sm"
              }`}
            >
              {m.content}
            </p>
          </div>
        ))}
        {busy && <p className="text-sm text-[#888888]">Thinking…</p>}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <div ref={endRef} />
      </div>

      <form onSubmit={submit} className="mt-3 flex gap-2">
        <input
          className="flex-1 rounded border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-[#209dd7] focus:outline-none"
          placeholder="Type your message…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Message"
        />
        <button
          type="submit"
          disabled={busy || !text.trim()}
          className="rounded bg-[#753991] px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
        >
          Send
        </button>
      </form>

      <button
        type="button"
        onClick={() => window.print()}
        disabled={!canDownload}
        className="mt-3 w-full rounded bg-[#209dd7] px-4 py-3 font-semibold text-white hover:opacity-90 disabled:opacity-50"
      >
        Download PDF
      </button>
      <p className="mt-1 text-xs text-[#888888]">Opens the print dialog; choose “Save as PDF” as the destination.</p>
    </section>
  );
}
