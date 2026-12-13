import { describe, expect, it } from "vitest";
import { coverFields, fillTemplate, normalizeTemplate, type DocumentSpec } from "./documents";

const spec: DocumentSpec = {
  slug: "x",
  name: "X",
  roles: [{ key: "provider", label: "Provider" }, { key: "customer", label: "Customer" }],
  fields: [
    { key: "governing_law", label: "Governing Law", help: "", inline: true },
    { key: "pilot_period", label: "Pilot Period", help: "", inline: false },
    { key: "provider_company", label: "Provider company name", help: "", inline: false },
    { key: "provider_name", label: "Provider signatory name", help: "", inline: false },
  ],
  template: "",
};

const span = (cls: string, t: string) => `<span class="${cls}_link">${t}</span>`;

describe("fillTemplate", () => {
  it("replaces role names, keeping possessives", () => {
    const md = `${span("keyterms", "Provider")} and ${span("keyterms", "Provider’s")} ${span("keyterms", "Customer")}`;
    const out = fillTemplate(md, spec, { provider_company: "Acme" });
    expect(out).toBe(`<span class="doc-value">Acme</span> and <span class="doc-value">Acme’s</span> ${span("keyterms", "Customer")}`);
  });

  it("replaces inline fields but leaves non-inline terms and empty values untouched", () => {
    const md = `${span("coverpage", "Governing Law")} ${span("orderform", "Pilot Period")}`;
    expect(fillTemplate(md, spec, { governing_law: "Delaware", pilot_period: "60 days" })).toBe(
      `<span class="doc-value">Delaware</span> ${span("orderform", "Pilot Period")}`,
    );
    expect(fillTemplate(md, spec, { governing_law: "  " })).toBe(md);
  });

  it("escapes user input", () => {
    const out = fillTemplate(span("keyterms", "Provider"), spec, { provider_company: "<b>A_B</b>" });
    expect(out).toBe('<span class="doc-value">&lt;b&gt;A&#95;B&lt;/b&gt;</span>');
  });
});

describe("coverFields", () => {
  it("excludes party fields", () => {
    expect(coverFields(spec).map((f) => f.key)).toEqual(["governing_law", "pilot_period"]);
  });
});

describe("normalizeTemplate", () => {
  it("reduces deeply indented roman-numeral items to 8 spaces", () => {
    expect(normalizeTemplate("            v. text\n    1. keep\n        a. keep")).toBe(
      "        v. text\n    1. keep\n        a. keep",
    );
  });
});
