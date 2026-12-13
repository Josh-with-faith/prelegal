import { describe, expect, it, vi } from "vitest";
import { GREETING, sendChat } from "./chat";

describe("sendChat", () => {
  it("posts history without the UI greeting, plus document and values", async () => {
    const result = { reply: "hi", document: "pilot-agreement", values: { a: "b" } };
    const fetchFn = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => result });
    const out = await sendChat([GREETING, { role: "user", content: "hello" }], null, { x: "y" }, fetchFn);
    const [url, init] = fetchFn.mock.calls[0];
    expect(url).toBe("/api/chat");
    expect(JSON.parse(init.body)).toEqual({ messages: [{ role: "user", content: "hello" }], document: null, values: { x: "y" } });
    expect(out).toEqual(result);
  });

  it("throws on non-ok responses", async () => {
    const fetchFn = vi.fn().mockResolvedValue({ ok: false, status: 401, json: async () => ({ detail: "Not authenticated" }) });
    await expect(sendChat([], null, {}, fetchFn)).rejects.toMatchObject({ status: 401 });
  });
});
