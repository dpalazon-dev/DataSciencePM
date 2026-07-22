/**
 * Create the folder tree, install the guides, and write the starter documents.
 *
 * The tree is not defined here — it is parsed from `project-structure.md` (see guides.js).
 * What *is* here is the two rules that guide marks non-negotiable, turned into files rather
 * than left as advice: `data/raw/` is git-ignored so real data cannot drift into the
 * repository, and `Sample_Data/` gets a README that says what it is not for. A tool that
 * scaffolds a project from a guide and then leaves the guide's hard rules unenforced is
 * only pretending to install them.
 *
 * Nothing here overwrites a file that already exists, except the guides, which are meant to
 * be replaced verbatim on every run.
 */

import { mkdir, writeFile, readFile, access } from "node:fs/promises";
import path from "node:path";

const exists = async (p) => { try { await access(p); return true; } catch { return false; } };

/** Write only if absent. Returns true when it wrote. */
async function writeNew(file, content) {
  if (await exists(file)) return false;
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, content, "utf8");
  return true;
}

export async function createTree(root, dirs) {
  const created = [];
  for (const { path: rel, description } of dirs) {
    const dir = path.join(root, rel);
    if (!(await exists(dir))) created.push(rel);
    await mkdir(dir, { recursive: true });
    // Git does not track empty directories, so a scaffold without these collapses on clone.
    const keep = path.join(dir, ".gitkeep");
    if (!(await exists(keep))) {
      await writeFile(keep, description ? `${description}\n` : "", "utf8");
    }
  }
  return created;
}

export async function enforceDataRules(root) {
  const written = [];
  // project-structure.md: "Real raw and processed data never enter the repository."
  for (const rel of ["data/raw", "data/processed"]) {
    const file = path.join(root, rel, ".gitignore");
    if (await writeNew(file, "# Real data never enters the repository (project-structure.md).\n" +
                             "# Version it separately and reference it by snapshot.\n*\n!.gitignore\n!.gitkeep\n")) {
      written.push(path.posix.join(rel, ".gitignore"));
    }
  }
  // project-structure.md: "Sample_Data/ is not a data lake."
  const readme = path.join(root, "Sample_Data", "README.md");
  if (await writeNew(readme, `# Sample_Data

Small sample data sets used to test the code. **Never** large raw or processed data, and
never anything confidential — this folder is committed.

Real data lives outside the repository, versioned separately and referenced by snapshot.
See \`.claude/dspm/project-structure.md\`.
`)) written.push("Sample_Data/README.md");
  return written;
}

/** The guides, verbatim. SCHEMA.md: the installer does not rewrite guide content. */
export async function installGuides(root, guides, guideDir) {
  const dir = path.join(root, guideDir);
  await mkdir(dir, { recursive: true });
  for (const [name, text] of Object.entries(guides)) {
    await writeFile(path.join(dir, name), text, "utf8");
  }
  return Object.keys(guides).length;
}

/**
 * The two documents project-structure.md says you never skip, even on a two-week proof of
 * concept. The charter is filled in from the interview; the exit report is a stub, because
 * it is written at the end and its value is that the slot already exists.
 */
export async function writeCharter(root, charter) {
  const file = path.join(root, "Docs", "Project", "Charter.md");
  const todo = (v) => v?.trim() || "**TODO** — the project is not ready to start until this is answered.";
  const wrote = await writeNew(file, `# Project charter — ${charter.name}

> Written at \`dspm init\`. project-structure.md: a project that cannot state its objective,
> its stakeholders, its value measure and its risks is not ready to be scaffolded.

## The problem

**What is being requested:** ${todo(charter.request)}

**What is actually needed:** ${todo(charter.need)}

These are deliberately two questions. Never take the request at face value.

## Stakeholders

${todo(charter.stakeholders)}

Everyone affected, not only the sponsor — an ignored stakeholder can stop the project dead.

## Value, and how it is measured

${todo(charter.value)}

Must be a measurable criterion agreed before modelling starts. "Time saved per user per
session" is one; "improve retention" is not.

## Success criteria

- **Business:** ${todo(charter.value)}
- **Technical:** **TODO** — what success looks like in modelling terms, and how it maps to
  the business criterion.
- **Kill criterion:** **TODO** — what result would make you stop. Write it now, while it is
  still cheap to agree.

## Risks

**TODO** — technical, market, societal, legal and security. Name the person accountable for
each category. See \`.claude/dspm/practices.md#ask-the-ethics-questions-at-kick-off\`.

## Resources

**TODO** — people, data sources, compute, and the access requests that have to be raised.

## Feasibility

**TODO** — how costly is a wrong prediction? That answer decides whether this is viable at
all. "Do not build this" is a legitimate outcome.
`);
  return wrote ? file : null;
}

export async function writeExitReport(root, name) {
  const file = path.join(root, "Docs", "Project", "Exit Report.md");
  const wrote = await writeNew(file, `# Exit report — ${name}

> Written at the end of the engagement. The record of what was actually delivered against
> what was chartered. project-structure.md names this and the charter as the two documents
> a project never skips.

## What was delivered

**TODO**

## Against what was chartered

**TODO** — compare with \`Charter.md\`, including what was dropped and why.

## What was learned

**TODO** — including dead ends. A deliverable that short-circuits a dead end has paid for
itself.

## What happens now

**TODO** — who owns the model, monitoring and retraining after this project closes.
`);
  return wrote ? file : null;
}

/**
 * The files the technology answers actually produce.
 *
 * This is what earns those questions their place in the interview. A choice that changed
 * nothing on disk would be a survey, not a setup step.
 */

const PY_IGNORE = [
  "__pycache__/", "*.py[cod]", ".venv/", "venv/", ".pytest_cache/", ".ipynb_checkpoints/",
];
const R_IGNORE = [".Rhistory", ".RData", ".Rproj.user/", "renv/library/"];

export async function writeProjectGitignore(root, { language, versionNotebooks }) {
  const blocks = [];
  if (language === "python" || language === "python-r") blocks.push(["Python", PY_IGNORE]);
  if (language === "r" || language === "python-r") blocks.push(["R", R_IGNORE]);
  if (!versionNotebooks) {
    // project-structure.md tells you to decide this early; here is the decision, recorded
    // where it takes effect rather than in a wiki nobody re-reads.
    blocks.push(["Notebooks are not versioned on this project", ["notebooks/*.ipynb"]]);
  }
  blocks.push(["Editors and OS", [".DS_Store", "Thumbs.db", ".idea/", ".vscode/"]]);

  const body = blocks.map(([title, lines]) => `# ${title}\n${lines.join("\n")}`).join("\n\n");
  return (await writeNew(path.join(root, ".gitignore"), `${body}\n`))
    ? ".gitignore" : null;
}

const PY_STACK = {
  sklearn: ["scikit-learn"],
  pytorch: ["torch"],
  tensorflow: ["tensorflow"],
  undecided: [],
};

/**
 * `codeDir` defaults to "Code" — TDSP's name for it, and the only one that existed before the
 * template axis — so a caller that does not pass one keeps today's behaviour exactly.
 */
export async function writeDependencies(root, { language, stack, codeDir = "Code" }) {
  if (language === "sql-bi") return null;

  if (language === "r") {
    return (await writeNew(path.join(root, codeDir, "install.R"),
      `# Packages this project needs. Run once: Rscript ${codeDir}/install.R\n` +
      `install.packages(c("tidyverse", "targets", "testthat"))\n`))
      ? `${codeDir}/install.R` : null;
  }

  const pkgs = [
    "pandas", "numpy", "matplotlib", "jupyter",
    ...(PY_STACK[stack] ?? []),
    // tests/ is a first-class folder in this layout, so the test runner is not optional.
    "pytest",
  ];
  return (await writeNew(path.join(root, "requirements.txt"),
    `# Pin these before anything reaches production: project-structure.md asks you to match\n` +
    `# software versions between development and production, or the model behaves differently.\n` +
    `${pkgs.join("\n")}\n`))
    ? "requirements.txt" : null;
}

/**
 * A container, for the targets that need one.
 *
 * project-structure.md: "ship in a container and document its image version, and prefer the
 * same language for training and serving". A notebook or a dashboard does not need this; a
 * served model or a scheduled pipeline does.
 */
export async function writeDockerfile(root, { target, language, codeDir = "Code" }) {
  if (target !== "service" && target !== "batch") return null;
  if (language === "r" || language === "sql-bi") return null;

  const entry = codeDir.replace(/\//g, ".");
  const run = target === "service"
    ? `# Serving: replace with your entry point, e.g.\n# CMD ["uvicorn", "${entry}.deployment.app:app", "--host", "0.0.0.0"]`
    : `# Batch: replace with the pipeline entry point, e.g.\n# CMD ["python", "-m", "${entry}.data-engineering.run"]`;

  return (await writeNew(path.join(root, codeDir, "deployment", "Dockerfile"),
    `# Pinned on purpose. An unpinned base image is how a model starts behaving differently\n` +
    `# in production than it did in training.\n` +
    `FROM python:3.12-slim\n\n` +
    `WORKDIR /app\n` +
    `COPY requirements.txt .\n` +
    `RUN pip install --no-cache-dir -r requirements.txt\n` +
    `COPY . .\n\n` +
    `${run}\n`))
    ? `${codeDir}/deployment/Dockerfile` : null;
}

export { exists, writeNew };
