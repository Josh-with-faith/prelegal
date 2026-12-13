"use client";

import Markdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import { coverFields, fillTemplate, normalizeTemplate, type DocumentSpec, type DocumentSummary, type Values } from "@/lib/documents";

const cell = "border border-zinc-400 p-2 align-top";

export function Placeholder({ documents }: { documents: DocumentSummary[] }) {
  return (
    <article className="rounded border border-dashed border-zinc-300 bg-white p-8 text-zinc-900">
      <h2 className="text-xl font-bold text-[#032147]">Documents I can draft</h2>
      <p className="mb-4 text-sm text-[#888888]">Tell the assistant which one you need.</p>
      <ul className="space-y-3">
        {documents.map((d) => (
          <li key={d.slug}>
            <p className="font-semibold">{d.name}</p>
            <p className="text-sm text-zinc-600">{d.description}</p>
          </li>
        ))}
      </ul>
    </article>
  );
}

export default function DocumentPreview({ spec, values }: { spec: DocumentSpec; values: Values }) {
  const v = (k: string) => values[k]?.trim() ?? "";
  // La plantilla trae su propio título (# ...); lo mostramos nosotros en la portada.
  const terms = normalizeTemplate(spec.template).replace(/^# .*\n/, "");
  const row = (label: string, suffix: string) => (
    <tr key={label}>
      <th className={`${cell} text-left`}>{label}</th>
      {spec.roles.map((r) => (
        <td key={r.key} className={`${cell} ${suffix === "" ? "h-8" : ""}`}>{suffix && v(`${r.key}_${suffix}`)}</td>
      ))}
    </tr>
  );

  return (
    <article id="document" className="doc rounded border border-zinc-200 bg-white p-8 text-zinc-900 shadow-sm print:border-0 print:p-0 print:shadow-none">
      <h1>{spec.name}</h1>
      <h2>Cover Page</h2>
      {coverFields(spec).map((f) => (
        <div key={f.key}>
          <h3>{f.label}</h3>
          <p>{v(f.key) || "__________"}</p>
        </div>
      ))}
      <p>By signing this Cover Page, each party agrees to enter into this agreement.</p>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th className={cell} />
            {spec.roles.map((r) => <th key={r.key} className={cell}>{r.label.toUpperCase()}</th>)}
          </tr>
        </thead>
        <tbody>
          {row("Signature", "")}
          {row("Print Name", "name")}
          {row("Title", "title")}
          {row("Company", "company")}
          {row("Notice Address", "address")}
          {row("Date", "")}
        </tbody>
      </table>
      <p className="text-xs text-zinc-500">
        Based on the Common Paper standard agreements, free to use under{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
      </p>
      <div className="doc-terms">
        <Markdown rehypePlugins={[rehypeRaw]}>{fillTemplate(terms, spec, values)}</Markdown>
      </div>
    </article>
  );
}
