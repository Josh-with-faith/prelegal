import { describe, expect, it, vi } from "vitest";
import { defaultValues } from "./nda";
import { GREETING, sendChat } from "./chat";

describe("sendChat", () => {
  const values = defaultValues(new Date("2026-12-12T12:00:00Z"));

  it("posts history without the UI greeting and returns the parsed body", async () => {
    const fetchFn = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ reply: "hi", values }) });
    const out = await sendChat([GREETING, { role: "user", content: "hello" }], values, fetchFn);
    const body = JSON.parse(fetchFn.mock.calls[0][1].body);
    expect(fetchFn.mock.calls[0][0]).toBe("/api/chat/nda");
    expect(body.messages).toEqual([{ role: "user", content: "hello" }]);
    expect(out.reply).toBe("hi");
  });

  it("throws on non-ok responses", async () => {
    const fetchFn = vi.fn().mockResolvedValue({ ok: false, status: 502 });
    await expect(sendChat([], values, fetchFn)).rejects.toThrow("502");
  });
});
