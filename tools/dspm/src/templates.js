/**
 * The template axis: which published project layout `dspm init` scaffolds.
 *
 * It is a third, independent decision alongside the process model and the coordination
 * framework — not a property of either. methodology.md picks phases; project-structure.md's
 * own account of a coordination framework's artefacts (backlog, board, increment) says they
 * are "kept out of the repository", so a framework never touches the tree either. Only the
 * template does, which is why it is asked, recorded and applied on its own rather than being
 * inferred from `model` or `framework`.
 *
 * project-structure.md is explicit that the tree should come from a published template rather
 * than an invented one: "Use a published template rather than inventing one: the TDSP project
 * template, Cookiecutter Data Science, the Data Science Lifecycle Process template, or
 * PyScaffold." Two of those four are implemented here.
 *
 * TDSP reuses the exact mechanism guides.js already had for it: parsed out of the guide's own
 * fenced block, so the tool cannot disagree with the guide it installs. Cookiecutter Data
 * Science is the guide's own named alternative, and the one methodology.md gives the reason to
 * reach for: TDSP "is a poor fit for a lone data scientist or a project with no production
 * goal."
 */

import { parseTree } from "./guides.js";

export const TEMPLATES = [
  { value: "tdsp", label: "TDSP", hint: "the full tree; production-bound, multi-role work" },
  { value: "cookiecutter", label: "Cookiecutter Data Science", hint: "a lone practitioner, or a short proof of concept" },
];

export const templateLabel = (id) => TEMPLATES.find((t) => t.value === id)?.label ?? id;

/**
 * Cookiecutter Data Science's own published structure
 * (https://cookiecutter-data-science.drivendata.org/) is: `data/{raw,interim,processed,
 * external}`, `docs/` (its own words: "a default mkdocs project"), `models/`, `notebooks/`,
 * `references/`, `reports/figures/`, and a `[module_name]/` package holding the source —
 * "source code for use in this project".
 *
 * Adapted for dspm, three things change. `interim`, `external`, `docs/`, `references/` and
 * `reports/` are dropped: a two-week proof of concept does not owe mkdocs and LaTeX figures a
 * folder before it owes a line of code, and project-structure.md's own data management section
 * only ever asks for `raw` and `processed`. `[module_name]/` — a folder Cookiecutter names
 * after the project itself — becomes the fixed `src/`, because dspm has no per-project
 * templating step to generate that name from. And `Sample_Data/` and `tests/` are added on top
 * of the Cookiecutter shape, neither of which its own template has, because
 * project-structure.md marks both non-negotiable regardless of how short the engagement is.
 */
const COOKIECUTTER_TREE = [
  { path: "Docs", description: "" },
  { path: "Docs/Project", description: "Charter.md, Exit Report.md" },
  { path: "notebooks", description: "Jupyter notebooks — Cookiecutter Data Science" },
  { path: "src", description: "source code for use in this project — Cookiecutter Data Science's [module_name]/" },
  { path: "models", description: "trained model artefacts — Cookiecutter Data Science" },
  { path: "data", description: "" },
  { path: "data/raw", description: "" },
  { path: "data/processed", description: "" },
  { path: "tests", description: "first-class here too — project-structure.md, not optional at any scale" },
  { path: "Sample_Data", description: "small samples only, for testing the code" },
];

/**
 * The folder tree for the chosen template. TDSP's is still parsed fresh from the guide every
 * time — that mechanism is what this repository calls load-bearing, and adding a second
 * template is not a reason to stop parsing the first. Cookiecutter has no guide fence to parse
 * against, so its tree is the fixed list above.
 */
export function treeFor(template, projectStructureMd) {
  return template === "cookiecutter" ? COOKIECUTTER_TREE : parseTree(projectStructureMd);
}

/**
 * Where source and deployment files land, per template. TDSP calls it `Code/`, matching the
 * folders parsed out of the guide. The Cookiecutter layout calls it `src/`, matching the
 * `[module_name]/` convention it was adapted from — a Dockerfile appearing under `Code/` in a
 * project that organises everything else under `src/` would look like it was bolted on from a
 * different template.
 */
const CODE_DIR = { tdsp: "Code", cookiecutter: "src" };
export const codeDirFor = (template) => CODE_DIR[template] ?? "Code";
