"use client";

import Markdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import { coverFields, fillTemplate, normalizeTemplate, type DocumentSpec, type DocumentSummary, type Values } from "@/lib/documents";

const cell = "border p-2 align-top";

export function Placeholder({ documents }: { documents: DocumentSummary[] }) {
  return (
    <article className="hk-panel p-8">
      <h2 className="hk-heading text-xl">Documents I can draft</h2>
      <p className="hk-muted mb-2">Tell the assistant which one you need.</p>
      <div className="hk-rule mb-4"><span /></div>
      <ul>
        {documents.map((d) => (
          <li key={d.slug} className="border-b border-[rgba(236,231,217,0.12)] py-3 last:border-b-0">
            <p className="hk-heading">{d.name}</p>
            <p className="hk-muted">{d.description}</p>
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
    <article id="document" className="doc p-10 print:p-0">
      <h1>{spec.name}</h1>
      <h2>Cover Page</h2>
      {coverFields(spec).map((f) => (
        <div key={f.key}>
          <h3>{f.label}</h3>
          <p>{v(f.key) || "__________"}</p>
        </div>
      ))}
      <p>By signing this Cover Page, each party agrees to enter into this agreement.</p>
      <table className="w-full border-collapse">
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
      <p className="muted text-sm">
        Based on the Common Paper standard agreements, free to use under{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
      </p>
      <div className="doc-terms">
        <Markdown rehypePlugins={[rehypeRaw]}>{fillTemplate(terms, spec, values)}</Markdown>
      </div>
    </article>
  );
}
