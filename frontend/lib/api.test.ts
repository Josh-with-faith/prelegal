import { describe, expect, it, vi } from "vitest";
import { api, ApiError } from "./api";

const res = (status: number, body?: unknown) => ({ ok: status < 400, status, json: async () => body });

describe("api", () => {
  it("sends JSON bodies with a content type and returns the parsed response", async () => {
    const f = vi.fn().mockResolvedValue(res(200, { id: 1 }));
    expect(await api("/x", { method: "POST", body: "{}" }, f)).toEqual({ id: 1 });
    expect(f.mock.calls[0][1].headers["Content-Type"]).toBe("application/json");
  });

  it("returns undefined for 204", async () => {
    expect(await api("/x", { method: "DELETE" }, vi.fn().mockResolvedValue(res(204)))).toBeUndefined();
  });

  it("throws ApiError with the backend detail, or a generic message for validation errors", async () => {
    await expect(api("/x", {}, vi.fn().mockResolvedValue(res(401, { detail: "Invalid email or password" })))).rejects.toMatchObject({
      status: 401,
      message: "Invalid email or password",
    });
    const validation = api("/x", {}, vi.fn().mockResolvedValue(res(422, { detail: [{ msg: "x" }] })));
    await expect(validation).rejects.toBeInstanceOf(ApiError);
    await expect(validation).rejects.toThrow(/try again/);
  });
});
