"use client";

import { useEffect, useState } from "react";
import Markdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import NdaChat from "@/components/NdaChat";
import {
  defaultValues,
  fillStandardTerms,
  formatDate,
  mndaTermText,
  confTermText,
  orBlank,
  type NdaValues,
} from "@/lib/nda";

export default function NdaGenerator({ standardTerms }: { standardTerms: string }) {
  const [v, setV] = useState<NdaValues>(() => defaultValues());
  // La fecha de hoy se fija en el cliente (el prerender no permite Date no determinista).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setV((p) => (p.effectiveDate ? p : { ...p, effectiveDate: new Date().toISOString().slice(0, 10) }));
  }, []);

  const row = (label: string, a: string, b: string) => (
    <tr key={label}>
      <th className="border border-zinc-400 p-2 text-left align-top">{label}</th>
      <td className="h-8 border border-zinc-400 p-2 align-top">{a}</td>
      <td className="border border-zinc-400 p-2 align-top">{b}</td>
    </tr>
  );

  return (
    <div className="mx-auto grid max-w-7xl gap-8 p-6 lg:grid-cols-[minmax(0,26rem)_1fr]">
      <NdaChat values={v} onValues={setV} />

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
