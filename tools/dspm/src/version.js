/**
 * A content-derived version for the seven installed guides.
 *
 * project.md records "guides_source: local", which says where the guides came from, not
 * which text they actually are. Two projects can both say "local" and still be installed
 * from different commits of knowledge/ -- the field that would answer "are all our projects
 * on the same guidance?" does not exist. A hash over the guides' own content is that field,
 * and it needs no release process or version number anyone has to remember to bump: the
 * guides change, the hash changes, with nothing to keep in sync by hand.
 */

import { createHash } from "node:crypto";
import { GUIDE_IDS } from "./guides.js";

/**
 * The tool's own version, as distinct from the guides'.
 *
 * Stated here rather than read from package.json: an `import ... with { type: "json" }` still
 * prints an experimental warning on Node 20, and a scaffolding tool that greets you with a
 * Node warning has spent its first impression badly. It is asserted against package.json in
 * the test suite, so the two cannot drift.
 */
export const VERSION = "0.1.0";

const LENGTH = 12;   // enough to tell two guide sets apart; short enough to sit in a table

/**
 * guides is the {filename: text} map loadGuides() returns. Hashed in the fixed GUIDE_IDS
 * order -- not the object's own key order, which depends on how it was built -- plus each
 * file's own name, so moving text from one guide into another of the same total length
 * still changes the result.
 */
export function guidesVersion(guides) {
  const hash = createHash("sha256");
  for (const id of GUIDE_IDS) {
    const name = `${id}.md`;
    const text = guides[name];
    if (text == null) throw new Error(`Cannot version the guides: ${name} is missing`);
    hash.update(name);
    hash.update("\n");
    hash.update(text.replace(/\r\n/g, "\n"));
    hash.update("\n");
  }
  return hash.digest("hex").slice(0, LENGTH);
}
