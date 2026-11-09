/**
 * Where the guides come from, and what dspm reads out of them.
 *
 * Two things here are load-bearing:
 *
 * 1. **The folder tree is parsed out of `project-structure.md`, not written here.** The
 *    repository's rule is that the scaffold is not invented, and a rule enforced by a
 *    comment is a rule that drifts. Parsing the guide's own fenced block makes the tool
 *    unable to disagree with the guide: edit the guide, the scaffold changes.
 *
 * 2. **The router table is parsed out of `knowledge/README.md`.** SCHEMA.md already defines
 *    that file as the index "so an agent can pick without loading all seven", which is
 *    exactly what the router block in a project's CLAUDE.md is for. Same job, so same
 *    source rather than a second copy that can fall out of step.
 */

import { readFile, access } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

export const GUIDE_IDS = [
  "methodology", "phases", "project-structure",
  "roles-and-collaboration", "practices", "ai-assisted-delivery",
  "data-governance",
];

const RAW_BASE = "https://raw.githubusercontent.com/dpalazon-dev/DataSciencePM/main/knowledge";
const HERE = path.dirname(fileURLToPath(import.meta.url));

const exists = async (p) => { try { await access(p); return true; } catch { return false; } };

/**
 * Local clone first, network second.
 *
 * A clone is the trustworthy source: it is inspectable, it is what the user reviewed, and
 * it works offline. The network path exists so the tool is usable without one, and it is
 * reported to the user rather than taken silently — installing markdown fetched from the
 * internet into someone's project should never be the invisible default.
 */
export async function resolveSource({ guidesPath, projectRoot } = {}) {
  const candidates = [
    guidesPath,
    process.env.DSPM_GUIDES,
    // A project's own installed copy comes before the clone. Those are the guides its
    // CLAUDE.md cites and the ones its team reviewed; if the clone has moved on, answering
    // from the newer text would quote something the project does not actually have.
    projectRoot ? path.resolve(projectRoot, ".claude/dspm") : null,
    path.resolve(HERE, "../../../knowledge"),   // running from a clone of this repo
    path.resolve(process.cwd(), "knowledge"),
  ].filter(Boolean);

  for (const dir of candidates) {
    if (await exists(path.join(dir, "README.md"))) return { kind: "local", dir };
  }
  if (guidesPath) throw new Error(`No guides at ${guidesPath} (expected README.md and the seven .md files)`);
  return { kind: "remote", dir: RAW_BASE };
}

/**
 * Newlines are normalised on the way in. A clone on Windows has CRLF and GitHub raw serves
 * LF, so every parser below would otherwise have to be right twice — and the one that was
 * not would fail only on one of the two platforms.
 */
const lf = (s) => s.replace(/\r\n/g, "\n");

async function readGuideFile(source, name) {
  if (source.kind === "local") return lf(await readFile(path.join(source.dir, name), "utf8"));
  const res = await fetch(`${source.dir}/${name}`);
  if (!res.ok) throw new Error(`Could not fetch ${name} from GitHub (HTTP ${res.status})`);
  return lf(await res.text());
}

/** The seven guides plus the README, verbatim. Verbatim matters: SCHEMA.md forbids rewriting. */
export async function loadGuides(source) {
  const names = [...GUIDE_IDS.map((id) => `${id}.md`), "README.md"];
  const entries = await Promise.all(
    names.map(async (n) => [n, await readGuideFile(source, n)]),
  );
  return Object.fromEntries(entries);
}

/** Frontmatter of one guide, flat scalars only — enough for title and summary. */
export function frontmatter(text) {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(lf(text));
  if (!m) return {};
  const out = {};
  let key = null;
  for (const line of m[1].split("\n")) {
    const kv = /^(\w+):\s*(.*)$/.exec(line);
    if (kv) {
      key = kv[1];
      out[key] = kv[2].replace(/^>\s*$/, "").trim();
    } else if (key && line.startsWith("  ")) {
      out[key] = `${out[key]} ${line.trim()}`.trim();
    }
  }
  return out;
}

/**
 * The scaffold, read out of the fenced block in project-structure.md. This is TDSP's tree —
 * one of the templates in templates.js, which also has a smaller one adapted from Cookiecutter
 * Data Science. TDSP's stays parsed rather than transcribed, same reasoning as ever: the tool
 * must not be able to disagree with the guide.
 * Two spaces of indent is one level; the text after the folder name is the guide's own
 * description of what belongs there, which becomes the note dspm writes beside it.
 */
export function parseTree(projectStructureMd) {
  const block = /```\n([\s\S]*?)```/.exec(lf(projectStructureMd));
  if (!block) throw new Error("project-structure.md has no fenced folder tree to read");

  const stack = [];
  const dirs = [];
  for (const line of block[1].split("\n")) {
    if (!line.trim()) continue;
    const indent = line.match(/^ */)[0].length;
    const [, name, description = ""] = /^\s*(\S+)\s*(.*)$/.exec(line);
    if (!name.endsWith("/")) continue;
    const depth = Math.floor(indent / 2);
    stack.length = depth;
    stack.push(name.replace(/\/$/, ""));
    dirs.push({ path: stack.join("/"), description: description.trim() });
  }
  if (!dirs.length) throw new Error("project-structure.md's folder tree parsed to nothing");
  return dirs;
}

/**
 * The routing table: which guide to read when doing what.
 * Read from the README's "Read it when you are…" table, which is the one place that already
 * answers that question.
 */
export function parseRouting(readmeMd) {
  const rows = [];
  for (const line of lf(readmeMd).split("\n")) {
    const m = /^\|\s*\[([^\]]+)\]\(([^)]+)\)\s*\|\s*(.+?)\s*\|$/.exec(line);
    if (m && m[2].endsWith(".md")) rows.push({ file: m[2], when: m[3] });
  }
  if (rows.length !== GUIDE_IDS.length) {
    throw new Error(`Expected ${GUIDE_IDS.length} routing rows in knowledge/README.md, found ${rows.length}`);
  }
  return rows;
}

/**
 * Phase lists, per process model.
 *
 * CRISP-DM comes from the comparison table in phases.md so it cannot drift from the guide.
 * The other two are stated in methodology.md as prose, so they are transcribed here with
 * the sentence they come from; there is nothing machine-readable to parse.
 */
export function phasesFor(model, phasesMd) {
  if (model === "crisp-dm" || model === "crisp-ml-q") {
    const phases = [];
    for (const line of lf(phasesMd).split("\n")) {
      const m = /^\|\s*([A-Z][A-Za-z ]+?)\s*\|.*\|.*\|.*\|$/.exec(line);
      if (m && !/CRISP-DM/.test(m[1])) phases.push(m[1].trim());
    }
    if (phases.length) return phases;
  }
  // methodology.md: "five stages ending in customer acceptance"
  if (model === "tdsp") {
    return ["Business Understanding", "Data Acquisition and Understanding", "Modeling",
            "Deployment", "Customer Acceptance"];
  }
  // methodology.md: "ideation, data acquisition and exploration, research and development,
  // validation, delivery, monitoring"
  if (model === "domino") {
    return ["Ideation", "Data Acquisition and Exploration", "Research and Development",
            "Validation", "Delivery", "Monitoring"];
  }
  return ["Business Understanding", "Data Understanding", "Data Preparation",
          "Modeling", "Evaluation", "Deployment"];
}

/** The process models the guides actually recommend, with the guide's reason for each. */
export const MODELS = [
  { value: "crisp-dm",   label: "CRISP-DM",   hint: "the default; start here unless you have a reason not to" },
  { value: "crisp-ml-q", label: "CRISP-ML(Q)", hint: "adds a QA layer; for real robustness or regulatory risk" },
  { value: "tdsp",       label: "TDSP",       hint: "production-bound and multi-role work" },
  { value: "domino",     label: "Domino",     hint: "lighter, team-based, ends in monitoring" },
];

/** The coordination frameworks, likewise. A life cycle alone is half a process. */
export const FRAMEWORKS = [
  { value: "data-driven-scrum", label: "Data Driven Scrum", hint: "when estimates are unreliable — usually" },
  { value: "scrum",             label: "Scrum",             hint: "when the organisation already runs it" },
  { value: "kanban",            label: "Kanban",            hint: "when process maturity is low" },
  { value: "none",              label: "None for now",      hint: "you can add one later with dspm sync" },
];
