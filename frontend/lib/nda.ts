export type Party = {
  name: string;
  title: string;
  company: string;
  address: string;
};

export type NdaValues = {
  purpose: string;
  effectiveDate: string; // ISO yyyy-mm-dd
  mndaTermType: "expires" | "continues";
  mndaTermYears: number;
  confTermType: "years" | "perpetuity";
  confTermYears: number;
  governingLaw: string;
  jurisdiction: string;
  modifications: string;
  party1: Party;
  party2: Party;
};

const emptyParty: Party = { name: "", title: "", company: "", address: "" };

export function defaultValues(today?: Date): NdaValues {
  return {
    purpose: "Evaluating whether to enter into a business relationship with the other party.",
    effectiveDate: today ? today.toISOString().slice(0, 10) : "",
    mndaTermType: "expires",
    mndaTermYears: 1,
    confTermType: "years",
    confTermYears: 1,
    governingLaw: "",
    jurisdiction: "",
    modifications: "",
    party1: { ...emptyParty },
    party2: { ...emptyParty },
  };
}

const BLANK = "__________";

export function orBlank(v: string): string {
  return v.trim() || BLANK;
}

export function formatDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return BLANK;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function years(n: number): string {
  const y = Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
  return `${y} year(s)`;
}

export function mndaTermText(v: NdaValues): string {
  return v.mndaTermType === "expires"
    ? `${years(v.mndaTermYears)} from Effective Date`
    : "period continuing until terminated in accordance with the terms of the MNDA";
}

export function confTermText(v: NdaValues): string {
  return v.confTermType === "years"
    ? `${years(v.confTermYears)} from Effective Date, but in the case of trade secrets until Confidential Information is no longer considered a trade secret under applicable laws`
    : "period in perpetuity";
}

/** Valores del cover page que se insertan en los términos estándar. */
export function coverFields(v: NdaValues): Record<string, string> {
  return {
    Purpose: orBlank(v.purpose),
    "Effective Date": formatDate(v.effectiveDate),
    "MNDA Term": mndaTermText(v),
    "Term of Confidentiality": confTermText(v),
    "Governing Law": orBlank(v.governingLaw),
    Jurisdiction: orBlank(v.jurisdiction),
  };
}

/** Escapa HTML y los caracteres que Markdown interpretaría dentro del <span> (p. ej. "_" o "*"). */
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/[\\`*_{}\[\]#~|]/g, (c) => `&#${c.charCodeAt(0)};`);
}

/** Sustituye los <span class="coverpage_link">Campo</span> por el valor elegido. */
export function fillStandardTerms(markdown: string, v: NdaValues): string {
  const fields = coverFields(v);
  return markdown.replace(
    /<span class="coverpage_link">([^<]*)<\/span>/g,
    (whole, key: string) =>
      key in fields
        ? `<span class="nda-value">${escapeHtml(fields[key])}</span>`
        : whole,
  );
}
