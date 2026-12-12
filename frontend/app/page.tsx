import { readFileSync } from "node:fs";
import { join } from "node:path";
import NdaGenerator from "@/components/NdaGenerator";

export default function Home() {
  // content/ lo genera scripts/copy-templates.mjs (predev / prebuild).
  const standardTerms = readFileSync(join(process.cwd(), "content", "Mutual-NDA.md"), "utf8");
  return <NdaGenerator standardTerms={standardTerms} />;
}
