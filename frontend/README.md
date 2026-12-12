# Prelegal frontend — Mutual NDA Creator (PREL-3)

Next.js (App Router, TypeScript, Tailwind). El usuario rellena un formulario y ve el Mutual NDA de Common Paper (CC BY 4.0) con sus datos; "Download PDF" abre el diálogo de impresión para guardarlo como PDF.

```bash
npm install
npm run dev     # copia ../templates a content/ y arranca en :3000
npm run build
npm test
```

Las plantillas viven en `../templates`; `scripts/copy-templates.mjs` las copia a `content/` (ignorado por git) antes de `dev`/`build`.
