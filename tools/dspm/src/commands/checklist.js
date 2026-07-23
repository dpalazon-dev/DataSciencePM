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
import { PALETTE, bold, canvasWidth, dim, emitData, ink, resolveFormat, sym, wrap } from "../ui.js";
import { panel } from "../art.js";
import { resolveSource, loadGuides } from "../guides.js";
import { phaseBrief } from "../search.js";

/**
 * One artefact, wrapped under its own bullet.
 *
 * These are whole sentences out of phases.md — "a situation assessment: resources,
 * requirements, risks and contingencies, a cost-benefit view, and the ethical exposure" — so
 * a bullet is routinely two or three lines, and the continuation has to sit under the text
 * rather than under the dot or the list stops looking like a list.
 */
const bullet = (text) => {
  const [head = "", ...rest] = wrap(text, canvasWidth() - 6);
  return [`  ${ink(PALETTE.spring)(sym("bullet"))} ${head}`, ...rest.map((l) => `    ${l}`)];
};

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

  // The closing criterion is boxed and everything else is not, because that is the ranking:
  // the artefacts are what the phase does, the criterion is what ends it, and a phase nobody
  // can call finished is the drift phases.md is about.
  emitData(brief, format, (b) => [
    `  ${bold(b.phase)}  ${dim(b.cite)}`,
    "",
    ...(b.produces.length
      ? [`  ${dim("It produces:")}`, ...b.produces.flatMap(bullet), ""]
      : []),
    ...panel(
      wrap(b.doneWhen ?? "the guide states no closing criterion.", canvasWidth() - 8),
      { title: "Done when" },
    ),
  ]);

  if (state) ask.note(`  Current phase of ${state.name}. Move on with \`dspm phase <name>\`.`);
  return 0;
}
