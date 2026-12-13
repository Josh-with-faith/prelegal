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
      {error && <p role="alert" className="mb-2 text-[#ff8a80]">{error}</p>}
      {items === null && !error && <p className="hk-muted">Loading…</p>}
      {items?.length === 0 && <p className="hk-muted">You have no saved documents yet. Draft one and choose Save.</p>}
      <ul className="max-h-80 overflow-y-auto">
        {items?.map((d) => (
          <li key={d.id} className="flex items-center justify-between gap-3 border-b border-[rgba(236,231,217,0.14)] py-3 last:border-b-0">
            <div className="min-w-0">
              <p className="hk-heading truncate text-sm">{d.title}</p>
              <p className="hk-muted text-sm">
                {documentNames[d.document_type] ?? d.document_type} · {d.updated_at.slice(0, 10)}
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button className="hk-btn hk-btn-soul hk-btn-sm" onClick={() => load(d.id)}>
                Open
              </button>
              {confirmId === d.id ? (
                <button className="hk-btn hk-btn-danger hk-btn-sm" onClick={() => remove(d.id)}>
                  Confirm
                </button>
              ) : (
                <button className="hk-btn hk-btn-sm" onClick={() => setConfirmId(d.id)}>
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
