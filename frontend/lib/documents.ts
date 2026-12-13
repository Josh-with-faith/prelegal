export type Role = { key: string; label: string };
export type DocField = { key: string; label: string; help: string; inline: boolean };
export type DocumentSpec = {
  slug: string;
  name: string;
  roles: Role[];
  fields: DocField[];
  template: string;
};
export type DocumentSummary = { slug: string; name: string; description: string };
export type Values = Record<string, string>;

export async function fetchJson<T>(url: string, fetchFn: typeof fetch = fetch): Promise<T> {
  const res = await fetchFn(url);
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json();
}

/** Escapa HTML y los caracteres que Markdown interpretaría dentro del <span>. */
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/[\\`*_{}\[\]#~|]/g, (c) => `&#${c.charCodeAt(0)};`);
}

/**
 * Algunas plantillas (DPA) anidan listas romanas con 12+ espacios, que Markdown interpreta como
 * bloque de código. Las reducimos a 8 espacios, como el resto de sus listas, para que sean párrafos.
 */
export function normalizeTemplate(markdown: string): string {
  return markdown.replace(/^ {12,}([ivx]+\. )/gm, "        $1");
}

const SPAN = /<span class="(?:coverpage|keyterms|orderform|businessterms)_link">([^<]*)<\/span>/g;

/**
 * Sustituye en las plantillas los nombres de las partes y los campos `inline` por sus valores.
 * Lo que aún no tiene valor se deja tal cual (el término definido).
 */
export function fillTemplate(markdown: string, spec: DocumentSpec, values: Values): string {
  const byLabel = new Map<string, string>();
  for (const f of spec.fields) if (f.inline) byLabel.set(f.label, f.key);
  for (const r of spec.roles) byLabel.set(r.label, `${r.key}_company`);

  return markdown.replace(SPAN, (whole, text: string) => {
    const [, base, possessive = ""] = /^(.*?)([’']s)?$/.exec(text)!;
    const value = values[byLabel.get(base) ?? ""]?.trim();
    return value ? `<span class="doc-value">${escapeHtml(value)}${possessive}</span>` : whole;
  });
}

/** Campos de la portada: todo salvo los datos de las partes (que van en la tabla de firmas). */
export function coverFields(spec: DocumentSpec): DocField[] {
  const partyKeys = new Set(spec.roles.flatMap((r) => ["company", "name", "title", "address"].map((s) => `${r.key}_${s}`)));
  return spec.fields.filter((f) => !partyKeys.has(f.key));
}
