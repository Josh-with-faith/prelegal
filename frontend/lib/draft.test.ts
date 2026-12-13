import { describe, expect, it } from "vitest";
import { stashDraft, takeDraft, type Draft } from "./draft";

function memory() {
  const m = new Map<string, string>();
  return {
    setItem: (k: string, v: string) => void m.set(k, v),
    getItem: (k: string) => m.get(k) ?? null,
    removeItem: (k: string) => void m.delete(k),
  };
}

const draft: Draft = { messages: [{ role: "user", content: "hi" }], document: "pilot-agreement", values: { a: "b" } };

describe("draft", () => {
  it("round-trips once and then clears", () => {
    const s = memory();
    stashDraft(draft, s);
    expect(takeDraft(s)).toEqual(draft);
    expect(takeDraft(s)).toBeNull();
  });

  it("ignores corrupted data", () => {
    const s = memory();
    s.setItem("prelegal-draft", "{not json");
    expect(takeDraft(s)).toBeNull();
    s.setItem("prelegal-draft", JSON.stringify({ messages: "x" }));
    expect(takeDraft(s)).toBeNull();
  });

  it("does not throw when storage fails", () => {
    expect(() => stashDraft(draft, { setItem: () => { throw new Error("full"); } })).not.toThrow();
  });
});
