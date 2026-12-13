import type { ChatMessage } from "@/lib/chat";
import type { Values } from "@/lib/documents";

/** Trabajo en curso que sobrevive a la ida a /login (solo dura lo que la pestaña). */
export type Draft = { messages: ChatMessage[]; document: string | null; values: Values };

const KEY = "prelegal-draft";

export function stashDraft(draft: Draft, storage: Pick<Storage, "setItem"> = sessionStorage): void {
  try {
    storage.setItem(KEY, JSON.stringify(draft));
  } catch {
    // almacenamiento lleno o bloqueado: se pierde el borrador, no pasa nada más
  }
}

/** Devuelve el borrador guardado (y lo borra), o null si no hay o está dañado. */
export function takeDraft(storage: Pick<Storage, "getItem" | "removeItem"> = sessionStorage): Draft | null {
  try {
    const raw = storage.getItem(KEY);
    storage.removeItem(KEY);
    const d = raw ? JSON.parse(raw) : null;
    return d && Array.isArray(d.messages) && typeof d.values === "object" ? d : null;
  } catch {
    return null;
  }
}
