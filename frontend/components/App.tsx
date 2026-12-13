"use client";

import { useEffect, useMemo, useState } from "react";
import AuthModal from "@/components/AuthModal";
import Chat from "@/components/Chat";
import DocumentPreview, { Placeholder } from "@/components/DocumentPreview";
import DocumentsModal from "@/components/DocumentsModal";
import SaveDocumentButton from "@/components/SaveDocumentButton";
import UserMenu from "@/components/UserMenu";
import { useAuth } from "@/lib/auth";
import { GREETING, type ChatMessage, type ChatResult } from "@/lib/chat";
import { fetchJson, type DocumentSpec, type DocumentSummary, type Values } from "@/lib/documents";
import { saveDocument, type SavedDocument } from "@/lib/saved";

type Modal = "auth" | "documents" | null;

export default function App() {
  const { user, loading } = useAuth();
  const [documents, setDocuments] = useState<DocumentSummary[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const [doc, setDoc] = useState<string | null>(null);
  const [spec, setSpec] = useState<DocumentSpec | null>(null);
  const [values, setValues] = useState<Values>({});
  // El documento guardado abierto, con su dueño: solo cuenta mientras ese usuario tenga sesión.
  const [saved, setSaved] = useState<{ id: number; owner: number } | null>(null);
  const [modal, setModal] = useState<Modal>(null);

  useEffect(() => {
    fetchJson<DocumentSummary[]>("/api/documents").then(setDocuments, () => {});
  }, []);

  useEffect(() => {
    if (!doc) return;
    let cancelled = false;
    fetchJson<DocumentSpec>(`/api/documents/${doc}`).then((s) => !cancelled && setSpec(s), () => {});
    return () => {
      cancelled = true;
    };
  }, [doc]);

  const savedId = saved && saved.owner === user?.id ? saved.id : null;
  const documentNames = useMemo(() => Object.fromEntries(documents.map((d) => [d.slug, d.name])), [documents]);
  // Mientras se carga la plantilla del documento recién elegido se sigue mostrando la lista.
  const ready = spec !== null && spec.slug === doc;

  const onResult = (r: ChatResult) => {
    if (r.document !== doc) setSaved(null); // otro documento: ya no es el guardado
    setDoc(r.document);
    setValues(r.values);
  };

  const newDocument = () => {
    setMessages([GREETING]);
    setDoc(null);
    setSpec(null);
    setValues({});
    setSaved(null);
  };

  const load = (loaded: SavedDocument) => {
    setMessages(loaded.messages.length ? [GREETING, ...loaded.messages] : [GREETING]);
    setDoc(loaded.document_type);
    setValues(loaded.values);
    setSaved({ id: loaded.id, owner: user!.id });
    setModal(null);
  };

  const save = async () => {
    if (!doc || !spec) return;
    const company = spec.roles.map((r) => values[`${r.key}_company`]?.trim()).find(Boolean);
    const result = await saveDocument(savedId, {
      document_type: doc,
      title: company ? `${spec.name} – ${company}` : spec.name,
      values,
      messages: messages.filter((m) => m !== GREETING),
    });
    setSaved({ id: result.id, owner: user!.id });
  };

  return (
    <div className="mx-auto max-w-7xl p-6">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-[#032147]">Prelegal</h1>
          <p className="text-sm text-[#888888]">Chat with the assistant; your agreement appears on the right.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={newDocument}
            className="rounded border border-[#209dd7] px-4 py-1.5 text-sm font-semibold text-[#209dd7] hover:bg-sky-50"
          >
            New Document
          </button>
          <SaveDocumentButton disabled={!ready} onSave={save} onNeedAuth={() => setModal("auth")} />
          {!loading &&
            (user ? (
              <UserMenu onOpenDocuments={() => setModal("documents")} />
            ) : (
              <button
                type="button"
                onClick={() => setModal("auth")}
                className="rounded border border-zinc-300 bg-white px-4 py-1.5 text-sm font-semibold hover:bg-zinc-50"
              >
                Sign in
              </button>
            ))}
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,26rem)_1fr]">
        <Chat messages={messages} onMessages={setMessages} document={doc} values={values} onResult={onResult} canDownload={ready} />
        {ready ? <DocumentPreview spec={spec} values={values} /> : <Placeholder documents={documents} />}
      </div>

      {modal === "auth" && <AuthModal onClose={() => setModal(null)} />}
      {modal === "documents" && (
        <DocumentsModal
          documentNames={documentNames}
          onLoad={load}
          onDeleted={(id) => id === savedId && setSaved(null)}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
