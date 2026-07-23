/**
 * `dspm init [path]` — interview, then scaffold.
 *
 * The order is the point. project-structure.md opens with "write the charter before creating
 * any folder", so the interview runs to completion — and gets confirmed — before a single
 * directory exists. A tool that scaffolds first and asks what the project is afterwards
 * teaches the opposite of the guide it installs.
 *
 * Every question has a flag, because a non-TTY run — an agent invoking dspm inside a
 * project — is a first-class mode, not a degraded one. What the interview cannot do without
 * a human is invent charter answers, so non-interactive runs get a charter template with
 * TODOs and are told so plainly.
 *
 * What each question is allowed to be is decided in interview.js; what the answers write is
 * here and in scaffold.js.
 */

import path from "node:path";
import { mkdir } from "node:fs/promises";
import * as ask from "../ask.js";
import * as project from "../project.js";
import * as router from "../router.js";
import * as scaffold from "../scaffold.js";
import * as interview from "../interview.js";
import { QUESTIONS } from "../situation.js";
import * as skill from "../skill.js";
import { guidesVersion, VERSION } from "../version.js";
import { PALETTE, bold, dim, ink, shortPath, sym } from "../ui.js";
import { badge, panel } from "../art.js";
import { resolveSource, loadGuides, parseRouting, phasesFor, MODELS, FRAMEWORKS } from "../guides.js";
import { TEMPLATES, treeFor, codeDirFor, templateLabel } from "../templates.js";
import { STACKS } from "../stacks.js";

const GUIDE_DIR = ".claude/dspm";

const validate = (name, value, list) => {
  if (value != null && !list.some((x) => x.value === value)) {
    throw new Error(`Unknown --${name} ${value}. One of: ${list.map((x) => x.value).join(", ")}`);
  }
};

export default async function init(target, flags) {
  const interactive = ask.isInteractive() && !flags.yes;

  // Defaulting to the working directory is convenient interactively, where the review step
  // shows the resolved path and waits for a yes. With nobody to ask it is a footgun: a
  // caller that passes no path — an agent, a script, a wrapper with an undefined variable —
  // silently scaffolds whatever directory it happened to be standing in. Make it say so.
  if (target == null && !interactive) {
    throw new Error(
      "Refusing to scaffold the current directory without being asked to.\n" +
      `  Name the target — \`dspm init ${path.basename(process.cwd())}\` — or pass --yes to mean here.`,
    );
  }

  const root = path.resolve(target ?? ".");

  // Flags for derived values are overrides, not answers, but they are still validated here
  // so a typo fails before the interview rather than silently falling back to a derivation.
  validate("model", flags.model, MODELS);
  validate("framework", flags.framework, FRAMEWORKS);
  validate("template", flags.template, TEMPLATES);
  validate("language", flags.language, interview.LANGUAGES);
  validate("stack", flags.stack, STACKS);
  validate("target", flags.target, interview.TARGETS);
  for (const q of QUESTIONS) validate(q.flag, flags[q.flag], q.options);

  ask.banner({ version: VERSION, tagline: "data science project scaffolding" });
  ask.title("dspm init", `Scaffolding ${shortPath(root)}`);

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

  // `root` goes in so the interview can read what is already there instead of asking for it.
  const answers = await interview.run({ flags, defaultName: path.basename(root), root });
  if (!(await interview.review(answers, shortPath(root)))) {
    ask.say("\n  Nothing written.");
    return 1;
  }

  const phases = phasesFor(answers.model, guides["phases.md"]);

  ask.title("Writing");
  await mkdir(root, { recursive: true });

  const created = await scaffold.createTree(root, treeFor(answers.template, guides["project-structure.md"]));
  ask.ok(`${created.length} folders created${created.length ? "" : " (tree already present)"}`);

  const guards = await scaffold.enforceDataRules(root);
  if (guards.length) ask.ok(`${guards.length} guard files keep real data out of the repository`);

  const codeDir = codeDirFor(answers.template);
  const [ignore, deps, docker] = await Promise.all([
    scaffold.writeProjectGitignore(root, answers),
    scaffold.writeDependencies(root, { ...answers, codeDir }),
    scaffold.writeDockerfile(root, { ...answers, codeDir }),
  ]);
  const plain = [ignore, docker].filter(Boolean);
  if (plain.length) ask.ok(`Written: ${plain.join(", ")}`);
  if (deps) {
    // "extended" is the case worth naming: it means the project already declared
    // dependencies and dspm added to them rather than refusing or overwriting.
    ask.ok(deps.action === "extended"
      ? `${deps.file} extended with ${deps.count} package${deps.count === 1 ? "" : "s"} your stack needs`
      : deps.action === "manual"
        ? `${deps.file} left alone — add these by hand: ${deps.added.join(", ")}`
        : `${deps.file} written for the ${answers.stack} stack`);
    if (deps.action === "extended") ask.under(`added: ${deps.added.join(", ")}`);
  }

  const n = await scaffold.installGuides(root, guides, GUIDE_DIR);
  ask.ok(`${n} guides installed verbatim into ${GUIDE_DIR}/`);

  const routing = parseRouting(guides["README.md"]);
  await skill.install(root, {
    routing, guideDir: GUIDE_DIR,
    model_label: project.modelLabel(answers.model),
    phase: phases[0],
  });
  ask.ok(`Routing lives in the ${skill.SKILL_DIR}/ skill, so it costs nothing until asked`);

  const charterFile = await scaffold.writeCharter(root, answers);
  ask.ok(charterFile ? "Docs/Project/Charter.md written" : "Docs/Project/Charter.md already existed — left alone");
  if (await scaffold.writeExitReport(root, answers.name)) ask.ok("Docs/Project/Exit Report.md stubbed");

  const state = {
    name: answers.name,
    model: answers.model,
    framework: answers.framework,
    language: answers.language,
    stack: answers.stack,
    target: answers.target,
    template: answers.template,
    phase: phases[0],
    phases,
    guides_source: source.kind,
    // Recorded here as well as in sync, so a project can answer "which guidance is this?"
    // from the moment it exists rather than only after someone happens to run sync.
    guides_version: guidesVersion(guides),
  };
  await project.save(root, state);
  ask.ok(`${GUIDE_DIR}/project.md records the decisions`);

  const block = router.renderBlock({
    model_label: project.modelLabel(answers.model),
    framework_label: project.frameworkLabel(answers.framework),
    phase: state.phase,
    guideDir: GUIDE_DIR,
  });
  const what = await router.write(path.join(root, "CLAUDE.md"), block, { projectName: answers.name });
  ask.ok({
    created: "CLAUDE.md created with the router block",
    replaced: "CLAUDE.md router block replaced — the rest of your file untouched",
    appended: "Router block appended to your existing CLAUDE.md",
    unchanged: "CLAUDE.md router block already current",
  }[what]);

  // The configuration, boxed, because this is the one screen someone scrolls back to a week
  // later. A sentence — "CRISP-DM + Data-Driven Scrum on the Cookiecutter layout, starting in
  // Business Understanding" — says the same five facts, and every one of them has to be
  // parsed out of a clause. A panel is five facts in five places.
  ask.title("Done");
  const summary = [
    ["Process", project.modelLabel(answers.model)],
    ...(answers.framework !== "none" ? [["Coordination", project.frameworkLabel(answers.framework)]] : []),
    ["Layout", templateLabel(answers.template)],
    ["Stack", answers.stack],
    ["Phase", `${ink(PALETTE.spring)(sym("stepHere"))} ${state.phase}`],
  ];
  const w = Math.max(...summary.map(([label]) => label.length));
  ask.show(panel(
    summary.map(([label, value]) => `${dim(label.padEnd(w))}   ${bold(value)}`),
    { title: `${badge("ready", PALETTE.mint)} ${answers.name}`, color: PALETTE.mint },
  ));

  if (!interactive) {
    ask.warn("Charter written as a template: a non-interactive run cannot invent its answers.");
    ask.under("Fill Docs/Project/Charter.md before starting data work.");
  }
  ask.say(`\n  Next: ${ink(PALETTE.spring)(`dspm phase "${phases[1] ?? phases[0]}"`)} ${dim("when this one closes.")}`);
  return 0;
}
