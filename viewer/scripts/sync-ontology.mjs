// Copies the canonical ontology into the app's bundle.
// ontology/ontology.json stays the single source of truth; this file is generated
// and git-ignored, so the viewer can never drift from the graph it displays.
import { copyFileSync, mkdirSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const here = dirname(fileURLToPath(import.meta.url))
const files = ["ontology.json", "relations.json"]

for (const name of files) {
  const src = resolve(here, `../../ontology/${name}`)
  const dest = resolve(here, `../src/data/${name}`)
  mkdirSync(dirname(dest), { recursive: true })
  copyFileSync(src, dest)
  console.log(`[sync-ontology] ${name} -> src/data/`)
}
