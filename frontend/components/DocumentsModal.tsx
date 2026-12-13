"use client";

import { useEffect, useState } from "react";
import Modal from "@/components/Modal";
import { deleteSaved, getSaved, listSaved, type SavedDocument, type SavedSummary } from "@/lib/saved";

type Props = { documentNames: Record<string, string>; onLoad: (doc: SavedDocument) => void; onDeleted: (id: number) => void; onClose: () => void };

export default function DocumentsModal({ documentNames, onLoad, onDeleted, onClose }: Props) {
  const [items, setItems] = useState<SavedSummary[] | null>(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    listSaved().then(setItems, () => setError("Could not load your documents."));
  }, []);

  async function load(id: number) {
    try {
      onLoad(await getSaved(id));
    } catch {
      setError("Could not open that document.");
    }
  }

  async function remove(id: number) {
    try {
      await deleteSaved(id);
      setItems((prev) => prev?.filter((d) => d.id !== id) ?? null);
      onDeleted(id);
    } catch {
      setError("Could not delete that document.");
    } finally {
      setConfirmId(null);
    }
  }

  return (
    <Modal title="My documents" onClose={onClose}>
      {error && <p role="alert" className="mb-2 text-sm text-red-700">{error}</p>}
      {items === null && !error && <p className="text-sm text-[#888888]">Loading…</p>}
      {items?.length === 0 && <p className="text-sm text-[#888888]">You have no saved documents yet.</p>}
      <ul className="max-h-80 space-y-2 overflow-y-auto">
        {items?.map((d) => (
          <li key={d.id} className="flex items-center justify-between gap-2 rounded border border-zinc-200 p-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{d.title}</p>
              <p className="text-xs text-[#888888]">
                {documentNames[d.document_type] ?? d.document_type} · {d.updated_at.slice(0, 10)}
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button className="rounded bg-[#209dd7] px-3 py-1 text-xs font-semibold text-white" onClick={() => load(d.id)}>
                Open
              </button>
              {confirmId === d.id ? (
                <button className="rounded bg-red-700 px-3 py-1 text-xs font-semibold text-white" onClick={() => remove(d.id)}>
                  Confirm
                </button>
              ) : (
                <button className="rounded border border-zinc-300 px-3 py-1 text-xs" onClick={() => setConfirmId(d.id)}>
                  Delete
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
