"use client";

import { useEffect, useState, type ReactNode } from "react";
import Markdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import {
  defaultValues,
  fillStandardTerms,
  formatDate,
  mndaTermText,
  confTermText,
  orBlank,
  type NdaValues,
  type Party,
} from "@/lib/nda";

const input =
  "w-full rounded border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none";

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium">{label}</span>
      {hint && <span className="block text-xs text-zinc-500">{hint}</span>}
      {children}
    </label>
  );
}

function PartyFields({ title, value, onChange }: { title: string; value: Party; onChange: (p: Party) => void }) {
  const set = (k: keyof Party) => (e: { target: { value: string } }) =>
    onChange({ ...value, [k]: e.target.value });
  return (
    <fieldset className="space-y-3 rounded border border-zinc-200 p-4">
      <legend className="px-1 text-sm font-semibold">{title}</legend>
      <Field label="Print Name"><input className={input} value={value.name} onChange={set("name")} /></Field>
      <Field label="Title"><input className={input} value={value.title} onChange={set("title")} /></Field>
      <Field label="Company"><input className={input} value={value.company} onChange={set("company")} /></Field>
      <Field label="Notice Address" hint="Email or postal address">
        <input className={input} value={value.address} onChange={set("address")} />
      </Field>
    </fieldset>
  );
}

export default function NdaGenerator({ standardTerms }: { standardTerms: string }) {
  const [v, setV] = useState<NdaValues>(() => defaultValues());
  // La fecha de hoy se fija en el cliente (el prerender no permite Date no determinista).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setV((p) => (p.effectiveDate ? p : { ...p, effectiveDate: new Date().toISOString().slice(0, 10) }));
  }, []);
  const set = <K extends keyof NdaValues>(k: K, val: NdaValues[K]) => setV((p) => ({ ...p, [k]: val }));

  const row = (label: string, a: string, b: string) => (
    <tr key={label}>
      <th className="border border-zinc-400 p-2 text-left align-top">{label}</th>
      <td className="h-8 border border-zinc-400 p-2 align-top">{a}</td>
      <td className="border border-zinc-400 p-2 align-top">{b}</td>
    </tr>
  );

  return (
    <div className="mx-auto grid max-w-7xl gap-8 p-6 lg:grid-cols-[minmax(0,26rem)_1fr]">
      <form className="space-y-5 print:hidden" onSubmit={(e) => e.preventDefault()}>
        <header>
          <h1 className="text-2xl font-bold">Mutual NDA Creator</h1>
          <p className="text-sm text-zinc-600">Fill in the details; the agreement updates on the right.</p>
        </header>

        <Field label="Purpose" hint="How Confidential Information may be used">
          <textarea className={input} rows={3} value={v.purpose} onChange={(e) => set("purpose", e.target.value)} />
        </Field>
        <Field label="Effective Date">
          <input type="date" className={input} value={v.effectiveDate} onChange={(e) => set("effectiveDate", e.target.value)} />
        </Field>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">MNDA Term</legend>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" checked={v.mndaTermType === "expires"} onChange={() => set("mndaTermType", "expires")} />
            Expires
            <input type="number" min={1} className={`${input} w-20`} value={v.mndaTermYears}
              onChange={(e) => set("mndaTermYears", Number(e.target.value))} />
            year(s) from Effective Date
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" checked={v.mndaTermType === "continues"} onChange={() => set("mndaTermType", "continues")} />
            Continues until terminated
          </label>
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Term of Confidentiality</legend>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" checked={v.confTermType === "years"} onChange={() => set("confTermType", "years")} />
            <input type="number" min={1} className={`${input} w-20`} value={v.confTermYears}
              onChange={(e) => set("confTermYears", Number(e.target.value))} />
            year(s) from Effective Date (trade secrets longer)
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" checked={v.confTermType === "perpetuity"} onChange={() => set("confTermType", "perpetuity")} />
            In perpetuity
          </label>
        </fieldset>

        <Field label="Governing Law (State)" hint="e.g. Delaware">
          <input className={input} value={v.governingLaw} onChange={(e) => set("governingLaw", e.target.value)} />
        </Field>
        <Field label="Jurisdiction" hint="e.g. courts located in New Castle, DE">
          <input className={input} value={v.jurisdiction} onChange={(e) => set("jurisdiction", e.target.value)} />
        </Field>
        <Field label="MNDA Modifications" hint="Optional">
          <textarea className={input} rows={3} value={v.modifications} onChange={(e) => set("modifications", e.target.value)} />
        </Field>

        <PartyFields title="Party 1" value={v.party1} onChange={(p) => set("party1", p)} />
        <PartyFields title="Party 2" value={v.party2} onChange={(p) => set("party2", p)} />

        <button
          type="button"
          onClick={() => window.print()}
          className="w-full rounded bg-blue-700 px-4 py-3 font-semibold text-white hover:bg-blue-800"
        >
          Download PDF
        </button>
        <p className="text-xs text-zinc-500">
          Opens the print dialog; choose “Save as PDF” as the destination.
        </p>
      </form>

      <article id="nda-document" className="nda-doc rounded border border-zinc-200 bg-white p-8 text-zinc-900 shadow-sm print:border-0 print:p-0 print:shadow-none">
        <h1>Mutual Non-Disclosure Agreement</h1>
        <h2>Cover Page</h2>
        <p>
          This Mutual Non-Disclosure Agreement (the “MNDA”) consists of: (1) this Cover Page (“<strong>Cover Page</strong>”) and
          (2) the Common Paper Mutual NDA Standard Terms Version 1.0 (“<strong>Standard Terms</strong>”). Any modifications of
          the Standard Terms should be made on the Cover Page, which will control over conflicts with the Standard Terms.
        </p>
        <h3>Purpose</h3>
        <p>{orBlank(v.purpose)}</p>
        <h3>Effective Date</h3>
        <p>{formatDate(v.effectiveDate)}</p>
        <h3>MNDA Term</h3>
        <p>{v.mndaTermType === "expires" ? "Expires " : "Continues: "}{mndaTermText(v)}.</p>
        <h3>Term of Confidentiality</h3>
        <p>{confTermText(v)}.</p>
        <h3>Governing Law &amp; Jurisdiction</h3>
        <p>Governing Law: {orBlank(v.governingLaw)}</p>
        <p>Jurisdiction: {orBlank(v.jurisdiction)}</p>
        <h3>MNDA Modifications</h3>
        <p>{v.modifications.trim() || "None."}</p>
        <p>By signing this Cover Page, each party agrees to enter into this MNDA as of the Effective Date.</p>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr><th className="border border-zinc-400 p-2" /><th className="border border-zinc-400 p-2">PARTY 1</th><th className="border border-zinc-400 p-2">PARTY 2</th></tr>
          </thead>
          <tbody>
            {row("Signature", "", "")}
            {row("Print Name", v.party1.name, v.party2.name)}
            {row("Title", v.party1.title, v.party2.title)}
            {row("Company", v.party1.company, v.party2.company)}
            {row("Notice Address", v.party1.address, v.party2.address)}
            {row("Date", "", "")}
          </tbody>
        </table>
        <p className="text-xs text-zinc-500">
          Common Paper Mutual Non-Disclosure Agreement (Version 1.0) free to use under{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
        </p>

        <div className="nda-terms">
          <Markdown rehypePlugins={[rehypeRaw]}>{fillStandardTerms(standardTerms, v)}</Markdown>
        </div>
      </article>
    </div>
  );
}
