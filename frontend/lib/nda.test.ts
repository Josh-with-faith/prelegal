import { describe, expect, it } from "vitest";
import { defaultValues, fillStandardTerms, formatDate, coverFields } from "./nda";

describe("nda", () => {
  const base = defaultValues(new Date("2026-12-12T12:00:00Z"));

  it("formats the effective date without timezone drift", () => {
    expect(formatDate("2026-12-12")).toBe("December 12, 2026");
    expect(formatDate("")).toBe("__________");
  });

  it("fills coverpage spans in the standard terms", () => {
    const md = 'laws of the State of <span class="coverpage_link">Governing Law</span>.';
    const out = fillStandardTerms(md, { ...base, governingLaw: "Delaware" });
    expect(out).toBe('laws of the State of <span class="nda-value">Delaware</span>.');
  });

  it("leaves unknown spans untouched and escapes user input", () => {
    const md = '<span class="coverpage_link">Other</span> <span class="coverpage_link">Purpose</span>';
    const out = fillStandardTerms(md, { ...base, purpose: "<b>x</b>" });
    expect(out).toContain('<span class="coverpage_link">Other</span>');
    expect(out).toContain("&lt;b&gt;x&lt;/b&gt;");
  });

  it("describes terms for both options", () => {
    expect(coverFields(base)["MNDA Term"]).toBe("1 year(s) from Effective Date");
    const f = coverFields({ ...base, mndaTermType: "continues", confTermType: "perpetuity" });
    expect(f["MNDA Term"]).toMatch(/until terminated/);
    expect(f["Term of Confidentiality"]).toBe("period in perpetuity");
  });

  it("keeps blanks and markdown characters from being parsed as markdown", () => {
    const md = '<span class="coverpage_link">Governing Law</span>';
    expect(fillStandardTerms(md, base)).toBe('<span class="nda-value">&#95;&#95;&#95;&#95;&#95;&#95;&#95;&#95;&#95;&#95;</span>');
    expect(fillStandardTerms(md, { ...base, governingLaw: "*a*" })).toContain("&#42;a&#42;");
  });
});
