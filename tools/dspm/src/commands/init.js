/**
 * `dspm init [path]` — interview, then scaffold.
 *
 * The order is the point. project-structure.md opens with "write the charter before creating
 * any folder", so this asks the charter questions before a single directory exists. A tool
 * that scaffolds first and asks what the project is afterwards teaches the opposite of the
 * guide it installs.
 *
 * Every question has a flag, because a non-TTY run — an agent invoking dspm inside a
 * project — is a first-class mode, not a degraded one. What the interview cannot do without
 * a human is invent charter answers, so non-interactive runs get a charter template with
 * TODOs and are told so plainly.
 */

import path from "node:path";
import { mkdir } from "node:fs/promises";
import * as ask from "../ask.js";
import * as project from "../project.js";
import * as router from "../router.js";
import * as scaffold from "../scaffold.js";
import { shortPath } from "../ui.js";
import {
  resolveSource, loadGuides, parseTree, parseRouting, phasesFor, MODELS, FRAMEWORKS,
} from "../guides.js";

const GUIDE_DIR = ".claude/dspm";

export default async function init(target, flags) {
  const root = path.resolve(target ?? ".");
  const interactive = ask.isInteractive() && !flags.yes;

  ask.title("dspm init");
  ask.note(`  Scaffolding ${shortPath(root)}`);

  const source = await resolveSource({ guidesPath: flags.guides });
  if (source.kind === "local") {
    ask.note(`  Guides: ${shortPath(source.dir)}`);
  } else {
    ask.warn(`No local clone found — downloading the guides from GitHub (${source.dir}).`);
    if (interactive && !(await ask.confirm("Fetch them?", { fallback: true }))) {
      ask.say("  Nothing written. Pass --guides <path> to use a local copy.");
      return 1;
    }
  }
  const guides = await loadGuides(source);

  // ---- the charter, before anything is created -------------------------------------
  ask.title("First, what is this project?");
  ask.note("  project-structure.md: a project that cannot answer these is not ready to be");
  ask.note("  scaffolded. Nothing is written until they are done.");

  const name = flags.name
    ?? await ask.text("Project name", { fallback: path.basename(root) });

  const charter = { name };
  if (interactive) {
    charter.request = await ask.text("What is the business asking for?", { hint: "In their words." });
    charter.need = await ask.text("What does it actually need?", { hint: "Often not the same thing." });
    charter.stakeholders = await ask.text("Who are the stakeholders?", { hint: "Everyone affected, not only the sponsor." });
    charter.value = await ask.text("How will value be measured?", { hint: "A measurable criterion, not 'improve retention'." });
  }

  // ---- how the work will be run ------------------------------------------------------
  ask.title("How will the work be run?");
  const model = flags.model ?? await ask.choose("Process model", MODELS);
  const framework = flags.framework ?? await ask.choose("Coordination framework", FRAMEWORKS);
  if (!MODELS.some((m) => m.value === model)) {
    throw new Error(`Unknown --model ${model}. One of: ${MODELS.map((m) => m.value).join(", ")}`);
  }
  if (!FRAMEWORKS.some((f) => f.value === framework)) {
    throw new Error(`Unknown --framework ${framework}. One of: ${FRAMEWORKS.map((f) => f.value).join(", ")}`);
  }

  const phases = phasesFor(model, guides["phases.md"]);

  // ---- now write ---------------------------------------------------------------------
  ask.title("Writing");
  await mkdir(root, { recursive: true });

  const created = await scaffold.createTree(root, parseTree(guides["project-structure.md"]));
  ask.ok(`${created.length} folders created${created.length ? "" : " (tree already present)"}`);

  const rules = await scaffold.enforceDataRules(root);
  if (rules.length) ask.ok(`${rules.length} guard files: ${rules.join(", ")}`);

  const n = await scaffold.installGuides(root, guides, GUIDE_DIR);
  ask.ok(`${n} guides installed verbatim into ${GUIDE_DIR}/`);

  const charterFile = await scaffold.writeCharter(root, charter);
  ask.ok(charterFile ? "Docs/Project/Charter.md written" : "Docs/Project/Charter.md already existed — left alone");
  const exitFile = await scaffold.writeExitReport(root, name);
  if (exitFile) ask.ok("Docs/Project/Exit Report.md stubbed");

  const state = {
    name, model, framework,
    phase: phases[0],
    phases,
    guides_source: source.kind,
  };
  await project.save(root, state);
  ask.ok(`${GUIDE_DIR}/project.md records the decisions`);

  const block = router.renderBlock({
    routing: parseRouting(guides["README.md"]),
    model_label: project.modelLabel(model),
    framework_label: project.frameworkLabel(framework),
    phase: state.phase,
    guideDir: GUIDE_DIR,
  });
  const what = await router.write(path.join(root, "CLAUDE.md"), block, { projectName: name });
  ask.ok({
    created: "CLAUDE.md created with the router block",
    replaced: "CLAUDE.md router block replaced — the rest of your file untouched",
    appended: "Router block appended to your existing CLAUDE.md",
    unchanged: "CLAUDE.md router block already current",
  }[what]);

  ask.title("Done");
  ask.say(`  ${project.modelLabel(model)}${framework !== "none" ? ` + ${project.frameworkLabel(framework)}` : ""}, starting in ${state.phase}.`);
  if (!interactive) {
    ask.warn("Charter written as a template: a non-interactive run cannot invent its answers.");
    ask.under("Fill Docs/Project/Charter.md before starting data work.");
  }
  ask.say(`  Next: \`dspm phase "${phases[1] ?? phases[0]}"\` when this one closes.`);
  return 0;
}
