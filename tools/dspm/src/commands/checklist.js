/**
 * `dspm checklist [phase]` — what this phase owes, and what closes it.
 *
 * The cheapest of the new commands to justify: `phases.md` already ends every phase section
 * with a **Done when:** line, so the closing criterion exists in a consistent place and only
 * needs handing back. Nothing here has an opinion about what a phase owes — change the
 * guide and the checklist changes.
 *
 * The point is the closing criterion rather than the task list. A phase that nobody can say
 * is finished is how projects drift, and phases.md is explicit that every phase ends in a
 * decision — proceed, iterate or stop — not merely in an artefact.
 */

import path from "node:path";
import * as ask from "../ask.js";
import * as project from "../project.js";
import { accent, bold, dim, emitData, resolveFormat, sym } from "../ui.js";
import { resolveSource, loadGuides } from "../guides.js";
import { phaseBrief } from "../search.js";

export default async function checklist(name, target, flags) {
  const root = path.resolve(target ?? ".");
  const format = resolveFormat(flags);

  let phaseName = name;
  let state = null;
  if (!phaseName) {
    state = await project.load(root);       // errors helpfully when there is no project
    phaseName = state.phase;
  }

  const source = await resolveSource({ guidesPath: flags.guides, projectRoot: root });
  const guides = await loadGuides(source);
  const brief = phaseBrief(guides["phases.md"], phaseName);

  if (!brief) {
    // Said plainly rather than approximated. TDSP's "Customer Acceptance" and Domino's
    // "Ideation" have no section in phases.md, and answering from the nearest one would be
    // the tool asserting something the corpus never said.
    ask.warn(`phases.md has no section for ${JSON.stringify(phaseName)}.`);
    ask.under("Your process model names a phase the guides do not cover. `dspm find` may still help.");
    emitData(null, format, () => []);
    return 1;
  }

  emitData(brief, format, (b) => [
    `${bold(b.phase)}  ${dim(b.cite)}`,
    "",
    ...(b.produces.length
      ? ["It produces:", ...b.produces.map((p) => `  ${dim(sym("bullet"))} ${p}`), ""]
      : []),
    `${accent("Done when:")} ${b.doneWhen ?? "the guide states no closing criterion."}`,
  ]);

  if (state) ask.note(`  Current phase of ${state.name}. Move on with \`dspm phase <name>\`.`);
  return 0;
}
