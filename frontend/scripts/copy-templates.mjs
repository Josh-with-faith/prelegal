// Copia las plantillas del NDA desde /templates (fuente única) a frontend/content.
import { cpSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "..", "templates");
const dest = join(root, "content");
mkdirSync(dest, { recursive: true });
for (const f of ["Mutual-NDA.md", "Mutual-NDA-coverpage.md", "LICENSE.txt"]) {
  cpSync(join(src, f), join(dest, f));
}
