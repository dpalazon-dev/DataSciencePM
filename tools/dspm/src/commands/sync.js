/**
 * `dspm sync` — reinstall the guides and re-render the router block from project.md.
 *
 * The command that makes the install maintainable: guides change upstream, and a project
 * that installed them six months ago should be able to take the new ones without redoing
 * its setup interview. Everything it needs is already in project.md.
 */

import path from "node:path";
import * as ask from "../ask.js";
import * as project from "../project.js";
import * as router from "../router.js";
import * as skill from "../skill.js";
import * as scaffold from "../scaffold.js";
import { resolveSource, loadGuides, parseRouting } from "../guides.js";
import { guidesVersion } from "../version.js";

const GUIDE_DIR = ".claude/dspm";

export default async function sync(target, flags) {
  const root = path.resolve(target ?? ".");
  const state = await project.load(root);

  ask.title("dspm sync");
  ask.note(`  ${state.name} — ${project.modelLabel(state.model)}, phase ${state.phase}`);

  const source = await resolveSource({ guidesPath: flags.guides });
  if (source.kind === "remote") ask.warn(`No local clone — pulling guides from GitHub.`);
  const guides = await loadGuides(source);

  const n = await scaffold.installGuides(root, guides, GUIDE_DIR);
  ask.ok(`${n} guides refreshed in ${GUIDE_DIR}/`);

  // project.md's "guides_source: local" says where the guides came from, not which text they
  // are — two projects can both say "local" on different commits of knowledge/. This is the
  // one place that content actually changes, so it is the one place the fingerprint is retaken.
  const previousVersion = state.guides_version;
  const version = guidesVersion(guides);
  await project.save(root, { ...state, guides_version: version });
  ask.ok(
    !previousVersion ? `Guides version ${version} recorded`
      : previousVersion === version ? `Guides version ${version} (unchanged)`
        : `Guides version ${version} (was ${previousVersion})`,
  );

  await skill.install(root, {
    routing: parseRouting(guides["README.md"]),
    guideDir: GUIDE_DIR,
    model_label: project.modelLabel(state.model),
    phase: state.phase,
  });
  ask.ok(`${skill.SKILL_DIR}/ skill refreshed`);

  const block = router.renderBlock({
    model_label: project.modelLabel(state.model),
    framework_label: project.frameworkLabel(state.framework),
    phase: state.phase,
    guideDir: GUIDE_DIR,
  });
  const what = await router.write(path.join(root, "CLAUDE.md"), block, { projectName: state.name });
  ask.ok({
    created: "CLAUDE.md created with the router block",
    replaced: "CLAUDE.md router block replaced",
    appended: "Router block appended to CLAUDE.md",
    unchanged: "CLAUDE.md router block already current",
  }[what]);
  return 0;
}
