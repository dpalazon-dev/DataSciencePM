/**
 * `dspm phase [name]` — move the project to another phase, or show where it is.
 *
 * Phases come from project.md, which got them from the process model chosen at init, which
 * got them from the guides. Nothing here has its own opinion about what the phases are.
 *
 * Matching is loose on purpose: "data prep" should find "Data Preparation". Someone marking
 * a phase closed is mid-thought about the work, not about spelling.
 *
 * phases.md is direct about the loop: "Loop back deliberately and record which phase you
 * re-entered and why; unrecorded loops are how projects drift." This command used to print
 * that line and leave the recording to a human — telling the user to do by hand the thing
 * the tool should do. Now every move appends a row to project.md's own history: when, from
 * which phase, to which, and why, plus which of proceed/iterate the guide says every phase
 * ends in — inferred from direction, since a loop back is exactly the case phases.md warns
 * about and it is distinguishable from moving on without asking a fourth question.
 */

import path from "node:path";
import * as ask from "../ask.js";
import { PALETTE, dim, ink, sym } from "../ui.js";
import { badge, rail } from "../art.js";
import * as project from "../project.js";
import * as router from "../router.js";
import * as skill from "../skill.js";
import { resolveSource, loadGuides, parseRouting } from "../guides.js";

const GUIDE_DIR = ".claude/dspm";
const norm = (s) => s.toLowerCase().replace(/[^a-z]/g, "");

export default async function phase(name, target, flags) {
  const root = path.resolve(target ?? ".");
  const state = await project.load(root);

  if (!state.phases?.length) {
    throw new Error("project.md lists no phases — re-run `dspm init` to rebuild it.");
  }

  if (!name) {
    const at = state.phases.indexOf(state.phase);
    ask.title(state.name, `${at + 1} of ${state.phases.length} — ${state.phase}`);
    // Drawn as a rail rather than listed. The question behind `dspm phase` is "how far along
    // is this", and a numbered list makes you count to answer it; three marker shapes on a
    // connected line answer it before it is asked.
    ask.show(rail(state.phases, { current: at }));
    ask.note(`\n  Move with: dspm phase "${state.phases[at + 1] ?? state.phases[0]}"`);
    return 0;
  }

  const wanted = norm(name);
  const match = state.phases.find((p) => norm(p) === wanted)
    ?? state.phases.find((p) => norm(p).startsWith(wanted))
    ?? state.phases.find((p) => norm(p).includes(wanted));

  if (!match) {
    throw new Error(
      `No phase matches ${JSON.stringify(name)} in this project.\n` +
      `  Phases: ${state.phases.join(", ")}`,
    );
  }
  if (match === state.phase) {
    ask.say(`  Already in ${match}.`);
    return 0;
  }

  const previous = state.phase;
  const fromIdx = state.phases.indexOf(previous);
  const toIdx = state.phases.indexOf(match);
  // A move to a later phase is the guide's "proceed"; anything else — back to an earlier
  // phase, or sideways past one without passing through it — is the loop phases.md means by
  // "iterate". "Stop" has no equivalent here: it ends the project, not moves it to a phase.
  const decision = toIdx > fromIdx ? "proceed" : "iterate";

  // Same rule the interview uses: an explicit flag answers the question outright; only ask
  // when there is a terminal to ask on and nobody has already answered non-interactively.
  const interactive = ask.isInteractive() && !flags.yes;
  let reason = flags.reason?.trim();
  if (!reason) {
    reason = interactive
      ? (await ask.text(`Why ${previous} -> ${match}?`, {
        hint: decision === "iterate"
          ? "phases.md: unrecorded loops are how projects drift."
          : "One line, recorded in project.md's history.",
      })).trim()
      : "";
  }
  // A blank reason is exactly the silent drift phases.md warns about, so the gap is written
  // down rather than left looking like an ordinary, explained move.
  if (!reason) reason = "unrecorded";

  const history = [
    ...(state.history ?? []),
    { when: project.today(), from: previous, to: match, decision, reason },
  ];
  await project.save(root, { ...state, phase: match, history });

  const source = await resolveSource({ guidesPath: flags.guides });
  const guides = await loadGuides(source);
  const block = router.renderBlock({
    model_label: project.modelLabel(state.model),
    framework_label: project.frameworkLabel(state.framework),
    phase: match,
    guideDir: GUIDE_DIR,
  });
  await router.write(path.join(root, "CLAUDE.md"), block, { projectName: state.name });
  // The skill states the phase too, so it goes stale unless it moves with it.
  await skill.install(root, {
    routing: parseRouting(guides["README.md"]),
    guideDir: GUIDE_DIR,
    model_label: project.modelLabel(state.model),
    phase: match,
  });

  // The arrow is coloured and the phases are not. A `dim()` here would end in the same SGR 22
  // that ends bold, so dimming the phase we came from would switch the heading's weight off
  // halfway through the line — the hazard ui.js's closing codes exist to avoid.
  ask.title(`${previous} ${ink(PALETTE.spring)(sym("arrow"))} ${match}`);
  // A loop back is the case phases.md warns about, so it is coloured as the exception it is
  // rather than reported in the same ink as moving on.
  ask.say(`  ${badge(decision, decision === "proceed" ? PALETTE.mint : PALETTE.amber)}`
    + `  ${dim("phases.md: every phase ends in a decision.")}`);
  ask.ok("project.md, CLAUDE.md and the skill updated");
  if (reason === "unrecorded") {
    ask.warn("No reason recorded — pass --reason, or run this on a terminal so it can ask.");
  } else {
    ask.under(`Why: ${reason}`);
  }
  return 0;
}
