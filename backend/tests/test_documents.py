import json
import re
from pathlib import Path

from app.documents import BY_SLUG, DOCUMENTS

CATALOG = json.loads((Path(__file__).resolve().parents[2] / "catalog.json").read_text())
SPAN = re.compile(r'<span class="(?:coverpage|keyterms|orderform|businessterms)_link">([^<]*)</span>')


def norm(s: str) -> str:
    s = re.sub(r"[’']s$", "", s)
    return s[:-1] if s.endswith("s") else s


def test_every_catalog_template_is_covered():
    covered = {d.template for d in DOCUMENTS} | {"Mutual-NDA-coverpage.md"}
    assert {c["filename"] for c in CATALOG} == covered


def test_unique_slugs_and_field_keys():
    assert len(BY_SLUG) == len(DOCUMENTS) == 11
    for d in DOCUMENTS:
        keys = [f.key for f in d.fields]
        assert len(keys) == len(set(keys)), d.slug


def test_every_term_in_templates_has_a_field_or_role():
    for d in DOCUMENTS:
        known = {norm(f.label) for f in d.fields} | {norm(r.label) for r in d.roles}
        missing = {m for m in SPAN.findall(d.read_template()) if norm(m) not in known}
        assert not missing, (d.slug, missing)


def test_inline_fields_exist_in_template():
    for d in DOCUMENTS:
        tpl = d.read_template()
        for f in d.fields:
            if f.inline:
                assert f'>{f.label}</span>' in tpl, (d.slug, f.label)
