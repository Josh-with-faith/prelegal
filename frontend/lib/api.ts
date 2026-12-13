/** fetch JSON con cookies; lanza Error con el `detail` del backend cuando es un texto. */
export async function api<T>(url: string, init: RequestInit = {}, fetchFn: typeof fetch = fetch): Promise<T> {
  const res = await fetchFn(url, {
    ...init,
    credentials: "same-origin",
    headers: { ...(init.body ? { "Content-Type": "application/json" } : {}), ...init.headers },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    const detail = typeof body?.detail === "string" ? body.detail : "Something went wrong. Please try again.";
    throw new ApiError(res.status, detail);
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}
