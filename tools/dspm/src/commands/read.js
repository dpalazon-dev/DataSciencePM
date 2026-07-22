/**
 * `dspm read <guide[#anchor]>` — print a guide, or one section of it.
 *
 * The other half of `find`. What `find` returns as a citation, this takes back as an
 * argument: `dspm find …` gives `phases.md#modeling`, and `dspm read phases.md#modeling`
 * prints exactly that section. A citation format you cannot paste back into the tool is a
 * citation format that makes people open the file instead.
 */

import * as ask from "../ask.js";
import { accent, emitData, resolveFormat } from "../ui.js";
import { resolveSource, loadGuides, GUIDE_IDS } from "../guides.js";
import { read as readGuide } from "../search.js";

export default async function read(reference, target, flags) {
  if (!reference) {
    throw new Error(
      `Nothing to read. Pass a guide, optionally with an anchor:\n` +
      `  dspm read phases\n` +
      `  dspm read phases.md#modeling\n` +
      `  Guides: ${GUIDE_IDS.join(", ")}`,
    );
  }

  const format = resolveFormat(flags);
  const source = await resolveSource({ guidesPath: flags.guides, projectRoot: target });
  const guides = await loadGuides(source);
  const found = readGuide(guides, reference);

  if (found.anchor) {
    ask.note(`  ${found.guide}.md#${found.anchor}`);
  } else {
    ask.note(`  ${found.guide}.md — whole guide`);
    ask.under("Narrow it with an anchor, or `dspm find` to locate one.");
  }

  emitData(found, format, (r) =>
    (r.heading ? [accent(r.heading), ""] : []).concat(r.text));
  return 0;
}
