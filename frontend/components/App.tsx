"use client";

import { useEffect, useState } from "react";
import Chat from "@/components/Chat";
import DocumentPreview, { Placeholder } from "@/components/DocumentPreview";
import type { ChatResult } from "@/lib/chat";
import { fetchJson, type DocumentSpec, type DocumentSummary, type Values } from "@/lib/documents";

export default function App() {
  const [documents, setDocuments] = useState<DocumentSummary[]>([]);
  const [doc, setDoc] = useState<string | null>(null);
  const [spec, setSpec] = useState<DocumentSpec | null>(null);
  const [values, setValues] = useState<Values>({});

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

  const onResult = (r: ChatResult) => {
    setDoc(r.document);
    setValues(r.values);
  };

  // Mientras se carga la plantilla del documento recién elegido se sigue mostrando la lista.
  const ready = spec !== null && spec.slug === doc;

  return (
    <div className="mx-auto grid max-w-7xl gap-8 p-6 lg:grid-cols-[minmax(0,26rem)_1fr]">
      <Chat document={doc} values={values} onResult={onResult} canDownload={ready} />
      {ready ? <DocumentPreview spec={spec} values={values} /> : <Placeholder documents={documents} />}
    </div>
  );
}
