import { api } from "./api";
import type { Values } from "@/lib/documents";

export type ChatMessage = { role: "user" | "assistant"; content: string };
export type ChatResult = { reply: string; document: string | null; values: Values };

export const GREETING: ChatMessage = {
  role: "assistant",
  content:
    "Hi! I can help you draft a legal agreement. Tell me what you need (for example an NDA, a cloud service agreement or a pilot agreement) and I'll guide you through it.",
};

/** Envía el historial, el documento elegido y los valores actuales; devuelve el nuevo estado. */
export async function sendChat(
  messages: ChatMessage[],
  document: string | null,
  values: Values,
  fetchFn: typeof fetch = fetch,
): Promise<ChatResult> {
  // El saludo inicial es solo de UI; la API espera que la conversación empiece con el usuario.
  const history = messages.filter((m) => m !== GREETING);
  return api<ChatResult>(
    "/api/chat",
    { method: "POST", body: JSON.stringify({ messages: history, document, values }) },
    fetchFn,
  );
}
