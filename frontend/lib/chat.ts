import type { NdaValues } from "@/lib/nda";

export type ChatMessage = { role: "user" | "assistant"; content: string };

export const GREETING: ChatMessage = {
  role: "assistant",
  content:
    "Hi! I'll help you draft a Mutual NDA. Tell me what it's for and who the parties are, and I'll fill in the document as we talk.",
};

/** Envía el historial y los valores actuales; devuelve la respuesta y los valores actualizados. */
export async function sendChat(
  messages: ChatMessage[],
  values: NdaValues,
  fetchFn: typeof fetch = fetch,
): Promise<{ reply: string; values: NdaValues }> {
  // El saludo inicial es solo de UI; la API espera que la conversación empiece con el usuario.
  const history = messages.filter((m, i) => !(i === 0 && m === GREETING));
  const res = await fetchFn("/api/chat/nda", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: history, values }),
  });
  if (!res.ok) throw new Error(`Chat request failed (${res.status})`);
  return res.json();
}
