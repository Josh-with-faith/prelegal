import { api } from "@/lib/api";
import type { ChatMessage } from "@/lib/chat";
import type { Values } from "@/lib/documents";

export type SavedSummary = { id: number; document_type: string; title: string; created_at: string; updated_at: string };
export type SavedDocument = SavedSummary & { values: Values; messages: ChatMessage[] };
export type SavePayload = { document_type: string; title: string; values: Values; messages: ChatMessage[] };

export const listSaved = () => api<SavedSummary[]>("/api/saved-documents");
export const getSaved = (id: number) => api<SavedDocument>(`/api/saved-documents/${id}`);
export const deleteSaved = (id: number) => api<void>(`/api/saved-documents/${id}`, { method: "DELETE" });

/** Crea el documento o, si ya se guardó antes (`id`), lo actualiza. */
export const saveDocument = (id: number | null, payload: SavePayload) =>
  id === null
    ? api<SavedDocument>("/api/saved-documents", { method: "POST", body: JSON.stringify(payload) })
    : api<SavedDocument>(`/api/saved-documents/${id}`, { method: "PUT", body: JSON.stringify(payload) });
